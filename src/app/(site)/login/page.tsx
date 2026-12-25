import { LoginPage } from "@/components/account/LoginPage";
import { pageMetadata } from "@/lib/i18n/server";

export const generateMetadata = () => pageMetadata("/login");

export default async function Page({ searchParams }: PageProps<"/login">) {
  return <LoginPage linkExpired={(await searchParams).link === "expired"} />;
}
