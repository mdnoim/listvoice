"use client";

import { fill } from "@/lib/i18n/fill";
import type { Lang } from "@/lib/i18n/config";
import { missingItems, type ChecklistId } from "@/lib/listing/fields";
import { isSkip } from "@/lib/listing/parse";
import { REPRESENTATIVES } from "@/lib/representatives";
import { simulatedLevel, speak, type Speech } from "@/lib/speech";
import { messageId, type Engine, type EngineHost } from "./engine";
import { ACKS, LINES, OPENINGS, QUESTIONS, SAMPLE_ANSWERS } from "./script";
import { templateDescription } from "./template";
import { runTool } from "./tools";

interface Options {
  /** Play both sides of the conversation, for the voice demo. */
  auto: boolean;
}

const WORD = 200;
const words = (text: string) => text.split(" ").length;

/**
 * Runs without an API key. It asks the checklist questions in order and saves
 * answers through the same tools the AI uses.
 */
export class ScriptedEngine implements Engine {
  private step: ChecklistId | null = null;
  private skipped = new Set<ChecklistId>();
  private ackIndex = 0;
  private level = false;
  private sound = true;
  private speech: Speech | null = null;
  /** Bumped by stop and pause: anything awaiting an older run gives up. */
  private run = 0;

  constructor(
    private host: EngineHost,
    private options: Options,
  ) {}

  getLevel = () => (this.level ? simulatedLevel() : 0.05);

  setSound(on: boolean) {
    this.sound = on;
    if (!on) this.speech?.cancel();
  }

  /** The item being asked about, so the UI can offer a sample answer. */
  sampleAnswer(lang: Lang): string | null {
    return this.step && SAMPLE_ANSWERS[lang][this.step];
  }

  async start() {
    const run = ++this.run;
    const { transcript, completedAt, representativeId } = this.host.draft();
    if (completedAt) return this.host.setStatus("listening");

    const last = transcript.at(-1);
    if (!last) {
      const rep = REPRESENTATIVES.find((item) => item.id === representativeId)!;
      const lang = this.host.lang();
      const opening = OPENINGS[representativeId];
      this.setStep(opening.step);
      const intro = rep.intro[lang];
      await this.say(opening.ask ? `${intro} ${this.question(opening.step)}` : intro, run);
      return this.listen(run);
    }

    // Coming back: carry on from the question that is still waiting.
    this.step ??= this.host.draft().lastStep;
    if (last.role === "you") return this.askNext("", run);
    return this.listen(run);
  }

  stop() {
    this.run++;
    this.level = false;
    this.speech?.cancel();
    this.speech = null;
  }

  pause() {
    this.stop();
    this.host.setStatus("paused");
  }

  sendText = (text: string) => {
    const run = ++this.run;
    this.speech?.cancel();
    this.host.upsertMessage({ id: messageId(), role: "you", text });
    void this.answer(text, run);
  };

  languageChanged = () => {};

  photosAdded = () => {
    if (this.step !== "photos") return;
    const run = ++this.run;
    void this.askNext(LINES[this.host.lang()].photos, run);
  };

  private setStep(step: ChecklistId) {
    this.step = step;
    this.host.setStep(step);
  }

  private nextStep(): ChecklistId | null {
    const { fields, photos } = this.host.draft();
    return missingItems(fields, photos.length).find((id) => !this.skipped.has(id)) ?? null;
  }

  private question(step: ChecklistId): string {
    const brief = this.host.draft().representativeId === "leo";
    return QUESTIONS[this.host.lang()][brief ? "brief" : "full"][step];
  }

  private ack(): string {
    const options = ACKS[this.host.lang()][this.host.draft().representativeId];
    return options[this.ackIndex++ % options.length];
  }

  private tool(name: string, args: Record<string, unknown> = {}) {
    const { fields, photos } = this.host.draft();
    return runTool(
      name,
      JSON.stringify(args),
      { fields, photoCount: photos.length },
      async (listing, tone, langs) =>
        Object.fromEntries(langs.map((lang) => [lang, templateDescription(listing, tone, lang)])),
    );
  }

  private async answer(text: string, run: number) {
    const lang = this.host.lang();
    const lines = LINES[lang];
    if (this.host.draft().completedAt) {
      await this.say(lines.after, run);
      return this.listen(run);
    }

    const step = (this.step ??= this.nextStep());
    if (!step) return this.finish(run);

    if (step === "photos" || isSkip(text)) {
      this.skipped.add(step);
      return this.askNext(lines.skipped, run);
    }

    const { result, effect } = await this.tool("updateListingField", { field: step, value: text });
    if (run !== this.run) return;
    if (!result.ok) {
      const numeric = ["bedrooms", "bathrooms", "squareFeet", "yearBuilt", "askingPrice"].includes(step);
      const examples: Partial<Record<ChecklistId, string>> = {
        bedrooms: "3.", bathrooms: "2.5.", squareFeet: "1,850.", yearBuilt: "1948.", askingPrice: "$525,000.",
      };
      const retry = numeric
        ? fill(lines.number, { example: examples[step]! })
        : step === "propertyType"
          ? lines.type
          : lines.unclear;
      await this.say(retry, run);
      return this.listen(run);
    }
    this.host.apply(effect);
    return this.askNext(this.ack(), run);
  }

  private async askNext(lead: string, run: number) {
    const step = this.nextStep();
    if (!step) return this.finish(run, lead);
    this.setStep(step);
    await this.say([lead, this.question(step)].filter(Boolean).join(" "), run);
    return this.listen(run);
  }

  private async finish(run: number, lead = "") {
    const { tone } = this.host.draft();
    const lines = LINES[this.host.lang()];
    await this.say([lead, lines.writing].filter(Boolean).join(" "), run);
    if (run !== this.run) return;
    this.host.setStatus("thinking");
    const written = await this.tool("generateDescription", { tone, language: this.host.lang() });
    await this.wait(900, run);
    if (run !== this.run) return;
    this.host.apply(written.effect);
    this.host.apply((await this.tool("saveListing")).effect);

    const { fields, photos } = this.host.draft();
    const open = missingItems(fields, photos.length).length;
    await this.say(open ? fill(lines.finishedOpen, { count: String(open) }) : lines.finished, run);
    if (run === this.run) this.host.setStatus("listening");
  }

  /** Waits for the homeowner, or plays their part in the voice demo. */
  private async listen(run: number) {
    if (run !== this.run) return;
    this.host.setStatus("listening");
    if (!this.options.auto || this.host.draft().completedAt) return;

    await this.wait(600, run);
    const text = this.sampleAnswer(this.host.lang());
    if (run !== this.run || !text) return;
    const id = messageId();
    this.host.setStatus("hearing");
    this.level = true;
    this.host.upsertMessage({ id, role: "you", text });
    await this.wait(400 + words(text) * WORD, run);
    if (run !== this.run) return;
    this.level = false;
    this.host.setStatus("thinking");
    await this.wait(350, run);
    if (run === this.run) await this.answer(text, run);
  }

  private async say(text: string, run: number) {
    if (run !== this.run) return;
    if (!this.options.auto) {
      this.host.setStatus("thinking");
      await this.wait(450, run);
      if (run === this.run) this.host.upsertMessage({ id: messageId(), role: "rep", text });
      return;
    }

    this.host.upsertMessage({ id: messageId(), role: "rep", text });
    this.host.setStatus("speaking");
    this.level = true;
    const started = performance.now();
    if (this.sound) {
      const rep = REPRESENTATIVES.find((item) => item.id === this.host.draft().representativeId)!;
      this.speech = speak(text, this.host.lang(), rep.sample);
      const spoken = await this.speech.done;
      // No voice in this browser: stop trying, and give time to read instead.
      if (!spoken) this.sound = false;
    }
    if (!this.sound) {
      await this.wait(400 + words(text) * WORD - (performance.now() - started), run);
    }
    if (run === this.run) this.level = false;
  }

  private wait(ms: number, run: number) {
    return new Promise<void>((resolve) => {
      const until = performance.now() + ms;
      const check = () =>
        run !== this.run || performance.now() >= until ? resolve() : setTimeout(check, 50);
      check();
    });
  }
}
