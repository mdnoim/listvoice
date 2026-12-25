"use client";

import { REPRESENTATIVES } from "@/lib/representatives";
import { messageId, type Engine, type EngineHost } from "./engine";
import type { ChatEvent } from "./events";

const HISTORY = 40;

/** Text chat through /api/chat, where the tools run on the server. */
export class ChatEngine implements Engine {
  private request: AbortController | null = null;
  private resuming = false;

  constructor(private host: EngineHost) {}

  getLevel = () => 0;
  languageChanged = () => {};
  photosAdded = () => {};

  async start() {
    const { transcript, representativeId } = this.host.draft();
    this.resuming = transcript.length > 0;
    if (transcript.length === 0) {
      const rep = REPRESENTATIVES.find((item) => item.id === representativeId)!;
      this.host.upsertMessage({ id: messageId(), role: "rep", text: rep.intro[this.host.lang()] });
    }
    if (transcript.at(-1)?.role === "you") return this.respond();
    this.host.setStatus("listening");
  }

  stop() {
    this.request?.abort();
    this.request = null;
  }

  sendText = (text: string) => {
    this.host.upsertMessage({ id: messageId(), role: "you", text });
    void this.respond();
  };

  private async respond() {
    this.stop();
    const request = new AbortController();
    this.request = request;
    this.host.setStatus("thinking");

    const id = messageId();
    let text = "";
    try {
      const draft = this.host.draft();
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: request.signal,
        body: JSON.stringify({
          representativeId: draft.representativeId,
          lang: this.host.lang(),
          fields: draft.fields,
          photoCount: draft.photos.length,
          resuming: this.resuming,
          messages: draft.transcript
            .filter((message) => message.text)
            .slice(-HISTORY)
            .map(({ role, text: content }) => ({ role, text: content.slice(0, 2000) })),
        }),
      });
      if (!response.ok || !response.body) {
        return this.host.fail(response.status === 429 ? "rate_limited" : "connection");
      }

      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      let finished = false;
      while (!finished) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop()!;
        for (const line of lines) {
          const event = JSON.parse(line) as ChatEvent;
          if (event.type === "text") {
            text += event.delta;
            this.host.setStatus("speaking");
            this.host.upsertMessage({ id, role: "rep", text });
          } else if (event.type === "effect") {
            this.host.apply(event.effect);
          } else {
            finished = true;
            if (event.type === "error") return this.host.fail("connection");
          }
        }
      }
      if (!finished) return this.host.fail("connection");
      this.host.setStatus("listening");
    } catch {
      if (request.signal.aborted) {
        if (text) this.host.upsertMessage({ id, role: "rep", text, interrupted: true });
        return;
      }
      this.host.fail("connection");
    }
  }
}
