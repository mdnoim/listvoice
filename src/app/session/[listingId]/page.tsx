import { pageMetadata } from "@/lib/i18n/server";
import { Session } from "@/components/session/Session";
import { hasOpenAIKey } from "@/lib/server/openai";

export const generateMetadata = () => pageMetadata("/session");

export default async function Page({ params, searchParams }: PageProps<"/session/[listingId]">) {
  const [{ listingId }, { mode }] = await Promise.all([params, searchParams]);
  return (
    <Session
      listingId={listingId}
      initialMode={mode === "text" ? "text" : "voice"}
      live={hasOpenAIKey()}
    />
  );
}
