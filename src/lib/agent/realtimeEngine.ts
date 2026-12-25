"use client";

import type { Lang } from "@/lib/i18n/config";
import { messageId, type Engine, type EngineHost } from "./engine";
import { runTool, type DescriptionWriter } from "./tools";

const CALLS_URL = "https://api.openai.com/v1/realtime/calls";
export const MAX_CALL_MINUTES = 10;

interface RealtimeItem {
  id: string;
  type: string;
  role?: string;
  status?: string;
  name?: string;
  call_id?: string;
  arguments?: string;
}

/** The server events this app reads. Everything else is ignored. */
interface ServerEvent {
  type: string;
  item_id?: string;
  delta?: string;
  transcript?: string;
  item?: RealtimeItem;
  response?: { status?: string; output?: RealtimeItem[] };
  error?: { code?: string; message?: string };
}

const writeDescription: DescriptionWriter = async (fields, tone, langs) => {
  const response = await fetch("/api/description", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields, tone, langs }),
  });
  if (!response.ok) throw new Error("description");
  return response.json();
};

/** Loudness of a stream, from 0 to 1. */
class Meter {
  private analyser: AnalyserNode;
  private samples: Uint8Array<ArrayBuffer>;

  constructor(context: AudioContext, stream: MediaStream) {
    this.analyser = context.createAnalyser();
    this.analyser.fftSize = 512;
    this.samples = new Uint8Array(this.analyser.fftSize);
    context.createMediaStreamSource(stream).connect(this.analyser);
  }

  read(): number {
    this.analyser.getByteTimeDomainData(this.samples);
    let sum = 0;
    for (const sample of this.samples) sum += ((sample - 128) / 128) ** 2;
    return Math.min(1, Math.sqrt(sum / this.samples.length) * 4.5);
  }
}

/** Live voice: the browser talks to OpenAI over WebRTC with a one-minute token. */
export class RealtimeEngine implements Engine {
  private pc: RTCPeerConnection | null = null;
  private channel: RTCDataChannel | null = null;
  private mic: MediaStream | null = null;
  private audio: HTMLAudioElement | null = null;
  private context: AudioContext | null = null;
  private micMeter: Meter | null = null;
  private repMeter: Meter | null = null;
  private limit: ReturnType<typeof setTimeout> | undefined;
  private stopped = false;
  private muted = false;
  private pushToTalk = false;
  private holding = false;
  private repSpeaking = false;
  private lines = new Map<string, string>();

  constructor(private host: EngineHost) {}

  getLevel = () => (this.repSpeaking ? this.repMeter : this.micMeter)?.read() ?? 0;

  async start() {
    this.host.setStatus("connecting");
    try {
      this.mic = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch (error) {
      if (this.stopped) return;
      const denied = error instanceof DOMException && error.name === "NotAllowedError";
      return this.fail(denied ? "mic_denied" : "mic_missing");
    }
    if (this.stopped) return this.release();

    try {
      this.context = new AudioContext();
      this.micMeter = new Meter(this.context, this.mic);

      const token = await this.fetchToken();
      if (this.stopped || !token) return;

      const pc = new RTCPeerConnection();
      this.pc = pc;
      pc.ontrack = ({ streams: [stream] }) => {
        this.audio = new Audio();
        this.audio.autoplay = true;
        this.audio.srcObject = stream;
        if (this.context) this.repMeter = new Meter(this.context, stream);
      };
      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "failed" && !this.stopped) this.fail("connection");
      };
      pc.addTrack(this.mic.getAudioTracks()[0], this.mic);
      this.applyMic();

      this.channel = pc.createDataChannel("oai-events");
      this.channel.onmessage = ({ data }) => void this.receive(JSON.parse(data as string));
      this.channel.onopen = () => {
        if (this.pushToTalk) this.sendTurnDetection();
        this.send({ type: "response.create" });
        this.host.setStatus("thinking");
      };
      this.channel.onclose = () => {
        if (!this.stopped) this.fail("connection");
      };

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      const answer = await fetch(CALLS_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/sdp" },
        body: offer.sdp,
      });
      if (this.stopped) return;
      if (!answer.ok) return this.fail("connection");
      await pc.setRemoteDescription({ type: "answer", sdp: await answer.text() });
      this.limit = setTimeout(() => this.fail("time_limit"), MAX_CALL_MINUTES * 60_000);
    } catch {
      if (!this.stopped) this.fail("connection");
    }
  }

  stop() {
    this.stopped = true;
    this.release();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.applyMic();
  }

  /** Turns automatic listening off, so the mic is only open while the button is held. */
  setPushToTalk(on: boolean) {
    this.pushToTalk = on;
    this.holding = false;
    this.applyMic();
    if (this.channel?.readyState === "open") this.sendTurnDetection();
  }

  press() {
    if (!this.pushToTalk || this.holding) return;
    this.holding = true;
    if (this.repSpeaking) {
      this.send({ type: "response.cancel" });
      this.send({ type: "output_audio_buffer.clear" });
    }
    this.send({ type: "input_audio_buffer.clear" });
    this.applyMic();
    this.host.setStatus("hearing");
  }

  letGo() {
    if (!this.holding) return;
    this.holding = false;
    this.applyMic();
    this.send({ type: "input_audio_buffer.commit" });
    this.send({ type: "response.create" });
    this.host.setStatus("thinking");
  }

  sendText = (text: string) => {
    const id = messageId();
    this.host.upsertMessage({ id, role: "you", text });
    this.send({
      type: "conversation.item.create",
      item: { id, type: "message", role: "user", content: [{ type: "input_text", text }] },
    });
    this.send({ type: "response.create" });
  };

  languageChanged = (lang: Lang) => {
    this.note(
      lang === "es"
        ? "The homeowner switched the page to Spanish. Speak Spanish from now on."
        : "The homeowner switched the page to English. Speak English from now on.",
    );
  };

  photosAdded = (count: number) => {
    this.note(`The homeowner added photos on the page. There are now ${count}.`);
  };

  private note(text: string) {
    this.send({
      type: "conversation.item.create",
      item: { type: "message", role: "system", content: [{ type: "input_text", text }] },
    });
  }

  private async fetchToken(): Promise<string | null> {
    const draft = this.host.draft();
    const response = await fetch("/api/realtime-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        representativeId: draft.representativeId,
        lang: this.host.lang(),
        fields: draft.fields,
        photoCount: draft.photos.length,
        resuming: draft.transcript.length > 0,
      }),
    });
    if (response.ok) return ((await response.json()) as { token: string }).token;
    if (!this.stopped) this.fail(response.status === 429 ? "rate_limited" : "connection");
    return null;
  }

  private send(event: Record<string, unknown>) {
    if (this.channel?.readyState === "open") this.channel.send(JSON.stringify(event));
  }

  private sendTurnDetection() {
    this.send({
      type: "session.update",
      session: {
        type: "realtime",
        audio: {
          input: {
            turn_detection: this.pushToTalk
              ? null
              : { type: "semantic_vad", create_response: true, interrupt_response: true },
          },
        },
      },
    });
  }

  private applyMic() {
    const open = !this.muted && (!this.pushToTalk || this.holding);
    this.mic?.getAudioTracks().forEach((track) => (track.enabled = open));
  }

  private async receive(event: ServerEvent) {
    switch (event.type) {
      case "input_audio_buffer.speech_started":
        this.host.setStatus("hearing");
        break;
      case "input_audio_buffer.speech_stopped":
        this.host.setStatus("thinking");
        break;

      // The homeowner's words arrive after the reply starts, so hold their place.
      case "conversation.item.added":
        if (event.item?.type === "message" && event.item.role === "user" && !this.isKnown(event.item.id)) {
          this.host.upsertMessage({ id: event.item.id, role: "you", text: "" });
        }
        break;
      case "conversation.item.input_audio_transcription.delta":
        this.append(event.item_id!, "you", event.delta ?? "");
        break;
      case "conversation.item.input_audio_transcription.completed": {
        const text = event.transcript?.trim();
        if (text) this.host.upsertMessage({ id: event.item_id!, role: "you", text });
        else this.host.removeMessage(event.item_id!);
        break;
      }
      case "conversation.item.input_audio_transcription.failed":
        this.host.removeMessage(event.item_id!);
        break;

      case "response.output_audio_transcript.delta":
        this.append(event.item_id!, "rep", event.delta ?? "");
        break;
      case "output_audio_buffer.started":
        this.repSpeaking = true;
        this.host.setStatus("speaking");
        break;
      case "output_audio_buffer.stopped":
        this.repSpeaking = false;
        this.host.setStatus("listening");
        break;
      case "output_audio_buffer.cleared":
        this.repSpeaking = false;
        break;
      case "conversation.item.truncated": {
        const text = this.lines.get(event.item_id!);
        if (text) this.host.upsertMessage({ id: event.item_id!, role: "rep", text, interrupted: true });
        break;
      }

      case "response.done":
        await this.runCalls(event.response);
        break;
      case "error":
        // Mostly races, such as cancelling a reply that has just ended.
        console.warn("realtime:", event.error?.code ?? event.error?.message);
        break;
    }
  }

  private async runCalls(response: ServerEvent["response"]) {
    const calls = (response?.output ?? []).filter(
      (item) => item.type === "function_call" && item.status !== "incomplete",
    );
    if (calls.length === 0) return;
    for (const call of calls) {
      const { fields, photos } = this.host.draft();
      const { result, effect } = await runTool(
        call.name ?? "",
        call.arguments ?? "",
        { fields, photoCount: photos.length },
        writeDescription,
      );
      if (this.stopped) return;
      this.host.apply(effect);
      this.send({
        type: "conversation.item.create",
        item: { type: "function_call_output", call_id: call.call_id, output: JSON.stringify(result) },
      });
    }
    // If they talked over the reply, their new turn already asked for a response.
    if (response?.status !== "cancelled") this.send({ type: "response.create" });
  }

  private isKnown(id: string) {
    return this.host.draft().transcript.some((message) => message.id === id);
  }

  private append(id: string, role: "rep" | "you", delta: string) {
    const text = (this.lines.get(id) ?? "") + delta;
    this.lines.set(id, text);
    this.host.upsertMessage({ id, role, text });
  }

  private fail(error: Parameters<EngineHost["fail"]>[0]) {
    this.stop();
    this.host.fail(error);
  }

  private release() {
    clearTimeout(this.limit);
    this.channel?.close();
    this.pc?.close();
    this.mic?.getTracks().forEach((track) => track.stop());
    if (this.audio) this.audio.srcObject = null;
    if (this.context && this.context.state !== "closed") void this.context.close();
    this.channel = this.pc = this.mic = this.audio = this.context = null;
    this.micMeter = this.repMeter = null;
    this.repSpeaking = false;
  }
}
