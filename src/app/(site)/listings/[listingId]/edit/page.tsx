import { Editor } from "@/components/editor/Editor";
import { pageMetadata } from "@/lib/i18n/server";
import { hasOpenAIKey } from "@/lib/server/openai";

export const generateMetadata = () => pageMetadata("/listings/edit");

export default async function Page({ params }: PageProps<"/listings/[listingId]/edit">) {
  return <Editor listingId={(await params).listingId} live={hasOpenAIKey()} />;
}
