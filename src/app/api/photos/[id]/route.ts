import { z } from "zod";
import { signedIn, signedInToRead } from "@/lib/server/account";
import { refuse } from "@/lib/server/guard";
import { PHOTO_BUCKET } from "@/lib/server/listings";

type Context = RouteContext<"/api/photos/[id]">;

const MAX_BYTES = 4 * 1024 * 1024;

async function photoPath({ params }: Context, userId: string): Promise<string | null> {
  const { id } = await params;
  return z.uuid().safeParse(id).success ? `${userId}/${id}.jpg` : null;
}

export async function GET(_request: Request, context: Context) {
  const signed = await signedInToRead();
  if (signed instanceof Response) return signed;

  const path = await photoPath(context, signed.userId);
  if (!path) return refuse(400, "bad_request");
  // The nonce skips the CDN, so a deleted photo is gone at once.
  const { data, error } = await signed.client.storage
    .from(PHOTO_BUCKET)
    .download(path, { cacheNonce: crypto.randomUUID() });
  if (error) return refuse(404, "not_found");
  return new Response(data, {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function PUT(request: Request, context: Context) {
  const signed = await signedIn(request, "photo", 300);
  if (signed instanceof Response) return signed;

  const path = await photoPath(context, signed.userId);
  if (!path) return refuse(400, "bad_request");
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return refuse(413, "too_large");
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MAX_BYTES) return refuse(413, "too_large");
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (!isJpeg) return refuse(415, "not_jpeg");

  const { error } = await signed.client.storage
    .from(PHOTO_BUCKET)
    .upload(path, bytes, { contentType: "image/jpeg", cacheControl: "0", upsert: true });
  if (error) {
    console.error("photo upload failed", error.message);
    return refuse(502, "unavailable");
  }
  return Response.json({ saved: true });
}

export async function DELETE(request: Request, context: Context) {
  const signed = await signedIn(request, "photo-delete", 600);
  if (signed instanceof Response) return signed;

  const path = await photoPath(context, signed.userId);
  if (!path) return refuse(400, "bad_request");
  const { error } = await signed.client.storage.from(PHOTO_BUCKET).remove([path]);
  if (error) return refuse(502, "unavailable");
  return Response.json({ deleted: true });
}
