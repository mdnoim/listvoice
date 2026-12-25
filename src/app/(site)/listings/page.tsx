import { Dashboard } from "@/components/listings/Dashboard";
import { pageMetadata } from "@/lib/i18n/server";

export const generateMetadata = () => pageMetadata("/listings");

export default function Page() {
  return <Dashboard />;
}
