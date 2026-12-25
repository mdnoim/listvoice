import { z } from "zod";
import { signedIn } from "@/lib/server/account";
import { refuse } from "@/lib/server/guard";
import { toRows } from "@/lib/server/listings";
import { listingSchema, parseBody } from "@/lib/server/schemas";

/** Creates the listing or replaces it, together with its conversation. */
export async function PUT(request: Request, { params }: RouteContext<"/api/listings/[id]">) {
  const signed = await signedIn(request, "save", 3000);
  if (signed instanceof Response) return signed;

  const draft = await parseBody(request, listingSchema);
  if (!draft || draft.id !== (await params).id) return refuse(400, "bad_request");

  const { error } = await signed.client.rpc("save_listing", toRows(draft));
  if (error) {
    console.error("listing save failed", error.code);
    // 42501: row level security, so the id belongs to someone else.
    return error.code === "42501" ? refuse(404, "not_found") : refuse(502, "unavailable");
  }
  return Response.json({ saved: true });
}

export async function DELETE(request: Request, { params }: RouteContext<"/api/listings/[id]">) {
  const signed = await signedIn(request, "delete", 600);
  if (signed instanceof Response) return signed;

  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return refuse(400, "bad_request");
  const { error } = await signed.client.from("listings").delete().eq("id", id);
  if (error) return refuse(502, "unavailable");
  return Response.json({ deleted: true });
}
