import { writeDescription } from "@/lib/server/description";
import { guard } from "@/lib/server/guard";
import { descriptionSchema, parseBody } from "@/lib/server/schemas";

export const maxDuration = 60;

export async function POST(request: Request) {
  const refused = guard(request, "description", 30);
  if (refused) return refused;

  const body = await parseBody(request, descriptionSchema);
  if (!body) return Response.json({ error: "bad_request" }, { status: 400 });

  try {
    return Response.json(await writeDescription(body.fields, body.tone, body.langs));
  } catch (error) {
    console.error("description failed", error);
    return Response.json({ error: "upstream" }, { status: 502 });
  }
}
