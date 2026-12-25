import { RepPicker } from "@/components/representatives/RepPicker";
import { REPRESENTATIVES } from "@/lib/representatives";

export default async function Page({ searchParams }: PageProps<"/representatives">) {
  const { rep } = await searchParams;
  const initial = REPRESENTATIVES.find((item) => item.id === rep)?.id ?? "maya";
  return <RepPicker initial={initial} />;
}
