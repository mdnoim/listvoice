import { signedInToRead } from "@/lib/server/account";
import { refuse } from "@/lib/server/guard";
import { LISTING_COLUMNS, fromRow, type ListingRow } from "@/lib/server/listings";

export async function GET() {
  const signed = await signedInToRead();
  if (signed instanceof Response) return signed;

  const { data, error } = await signed.client
    .from("listings")
    .select(LISTING_COLUMNS)
    .order("updated_at", { ascending: false })
    .overrideTypes<ListingRow[], { merge: false }>();
  if (error) {
    console.error("listings read failed", error.code);
    return refuse(502, "unavailable");
  }
  return Response.json({ listings: data.map(fromRow) }, { headers: { "Cache-Control": "no-store" } });
}
