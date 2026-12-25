import type { Metadata, Viewport } from "next";
import { MotionConfig } from "framer-motion";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { LanguageProvider } from "@/components/site/LanguageProvider";
import { copy } from "@/lib/i18n";
import { getRequestLang } from "@/lib/i18n/server";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = copy[await getRequestLang()].meta;
  return { title, description };
}

export const viewport: Viewport = { themeColor: "#2541ff" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await getRequestLang();

  return (
    <html lang={lang} data-scroll-behavior="smooth">
      <body className="antialiased">
        <MotionConfig reducedMotion="user">
          <LanguageProvider initialLang={lang}>
            <Header />
            {children}
            <Footer />
          </LanguageProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
