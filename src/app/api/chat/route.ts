import type { ResponseInputItem } from "openai/resources/responses/responses";
import type { ChatEvent } from "@/lib/agent/events";
import { buildInstructions } from "@/lib/agent/prompt";
import { AGENT_TOOLS, runTool } from "@/lib/agent/tools";
import { writeDescription } from "@/lib/server/description";
import { guard, visitorId } from "@/lib/server/guard";
import { TEXT_MODEL, openai } from "@/lib/server/openai";
import { chatSchema, parseBody } from "@/lib/server/schemas";

export const maxDuration = 60;

/** Enough for save details → write description → save listing → reply. */
const MAX_ROUNDS = 6;

export async function POST(request: Request) {
  const refused = guard(request, "chat", 120);
  if (refused) return refused;

  const body = await parseBody(request, chatSchema);
  if (!body) return Response.json({ error: "bad_request" }, { status: 400 });

  const client = openai();
  const safetyId = visitorId(request);
  const encoder = new TextEncoder();
  const abort = new AbortController();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) =>
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));

      const state = { fields: body.fields, photoCount: body.photoCount };
      const instructions = buildInstructions({ ...body, mode: "text" });
      const input: ResponseInputItem[] = body.messages.map((message) => ({
        role: message.role === "you" ? "user" : "assistant",
        content: message.text,
      }));

      try {
        for (let round = 0; round < MAX_ROUNDS; round++) {
          const lastRound = round === MAX_ROUNDS - 1;
          const events = await client.responses.create(
            {
              model: TEXT_MODEL,
              instructions,
              input,
              tools: AGENT_TOOLS.map((tool) => ({ ...tool, strict: true })),
              tool_choice: lastRound ? "none" : "auto",
              reasoning: { effort: "low" },
              include: ["reasoning.encrypted_content"],
              max_output_tokens: 2000,
              store: false,
              stream: true,
              safety_identifier: safetyId,
            },
            { signal: abort.signal },
          );

          let calls = 0;
          for await (const event of events) {
            if (event.type === "response.output_text.delta") {
              send({ type: "text", delta: event.delta });
            } else if (event.type === "response.failed" || event.type === "error") {
              throw new Error("The model response failed.");
            } else if (event.type === "response.completed" || event.type === "response.incomplete") {
              input.push(...(event.response.output as ResponseInputItem[]));
              for (const item of event.response.output) {
                if (item.type !== "function_call") continue;
                calls++;
                const { result, effect } = await runTool(item.name, item.arguments, state, writeDescription);
                if (effect.fields) state.fields = effect.fields;
                if (Object.keys(effect).length > 0) send({ type: "effect", effect });
                input.push({
                  type: "function_call_output",
                  call_id: item.call_id,
                  output: JSON.stringify(result),
                });
              }
            }
          }
          if (calls === 0) break;
        }
        send({ type: "done" });
      } catch (error) {
        if (!abort.signal.aborted) {
          console.error("chat failed", error);
          send({ type: "error" });
        }
      }
      if (!abort.signal.aborted) controller.close();
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}
