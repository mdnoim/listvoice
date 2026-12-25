import { PERSONAS } from "@/lib/agent/personas";
import { buildInstructions } from "@/lib/agent/prompt";
import { AGENT_TOOLS } from "@/lib/agent/tools";
import { guard, visitorId } from "@/lib/server/guard";
import { REALTIME_MODEL, openai } from "@/lib/server/openai";
import { parseBody, sessionSchema } from "@/lib/server/schemas";

/** Swaps the real key for a token that can only open a voice session in the next minute. */
export async function POST(request: Request) {
  const refused = guard(request, "realtime", 6);
  if (refused) return refused;

  const body = await parseBody(request, sessionSchema);
  if (!body) return Response.json({ error: "bad_request" }, { status: 400 });

  const persona = PERSONAS[body.representativeId];
  try {
    const secret = await openai().realtime.clientSecrets.create(
      {
        expires_after: { anchor: "created_at", seconds: 60 },
        session: {
          type: "realtime",
          model: REALTIME_MODEL,
          instructions: buildInstructions({ ...body, mode: "voice" }),
          output_modalities: ["audio"],
          max_output_tokens: 2048,
          tools: AGENT_TOOLS,
          tool_choice: "auto",
          audio: {
            input: {
              noise_reduction: { type: "near_field" },
              transcription: { model: "gpt-transcribe", languages: ["en", "es"] },
              turn_detection: {
                type: "semantic_vad",
                eagerness: persona.eagerness,
                create_response: true,
                interrupt_response: true,
              },
            },
            output: { voice: persona.voice },
          },
        },
      },
      { headers: { "OpenAI-Safety-Identifier": visitorId(request) } },
    );
    return Response.json(
      { token: secret.value, expiresAt: secret.expires_at },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("realtime session failed", error);
    return Response.json({ error: "upstream" }, { status: 502 });
  }
}
