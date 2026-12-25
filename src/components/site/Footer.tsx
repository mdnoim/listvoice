"use client";

import Link from "next/link";
import { MicIcon } from "@/components/ui/icons";
import { PillLink } from "@/components/ui/PillButton";
import { useLanguage } from "./LanguageProvider";
import { LogoMark } from "./Logo";

export function Footer() {
  const { t } = useLanguage();

  const links = [
    { href: "/#how", label: t.nav.how },
    { href: "/#fee", label: t.nav.fee },
    { href: "/representatives", label: t.nav.reps },
    { href: "/listings", label: t.footer.listings },
    { href: "/login", label: t.nav.login },
  ];

  return (
    <footer className="on-dark bg-ink text-white">
      <div className="shell pt-20 pb-10 lg:pt-32">
        <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <h2 className="tight max-w-[11ch] text-title">{t.footer.title}</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <PillLink tone="lime" href="/representatives?mode=voice" prefetch={false}>
              <MicIcon />
              {t.cta.voice}
            </PillLink>
            <PillLink tone="outline" href="/representatives?mode=text" prefetch={false}>
              {t.cta.type}
            </PillLink>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-8 border-t-[3px] border-white pt-8 lg:mt-28 lg:flex-row lg:items-center lg:justify-between">
          <p className="flex items-center gap-2.5 text-2xl font-bold tracking-[-0.04em]">
            <LogoMark className="h-6 text-lime" />
            Listvoice
          </p>
          <ul className="flex flex-wrap gap-x-7">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  prefetch={false}
                  className="flex min-h-11 items-center underline-offset-[6px] decoration-2 hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-baseline lg:justify-between">
          <p className="font-bold text-lime">{t.footer.concept}</p>
          <p className="max-w-[62ch] text-base">{t.footer.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
