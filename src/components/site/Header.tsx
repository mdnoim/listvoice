"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAccount } from "@/lib/account/account";
import { LanguageToggle } from "./LanguageToggle";
import { useLanguage } from "./LanguageProvider";
import { LogoMark } from "./Logo";

export function Header() {
  const { t } = useLanguage();
  const account =
    useAccount().kind === "guest"
      ? { href: "/login", label: t.nav.login }
      : { href: "/listings", label: t.nav.listings };
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  const links = [
    { href: "/#how", label: t.nav.how },
    { href: "/#fee", label: t.nav.fee },
    { href: "/#representatives", label: t.nav.reps },
    { href: "/#questions", label: t.nav.faq },
  ];

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="on-dark relative z-20 bg-blue text-white">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-30 focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:font-bold focus:text-ink"
      >
        {t.nav.skip}
      </a>
      <div className="shell flex min-h-20 items-center gap-2 sm:gap-3">
        <Link
          href="/"
          className="mr-auto flex min-h-11 items-center gap-2 text-[1.375rem] font-bold max-[359px]:text-lg sm:gap-2.5 sm:text-[1.625rem] tracking-[-0.04em]"
        >
          <LogoMark className="h-6 text-lime sm:h-7" />
          Listvoice
        </Link>

        <nav aria-label={t.nav.main} className="mr-4 hidden gap-7 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex min-h-11 items-center font-bold underline-offset-[6px] decoration-[3px] hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <LanguageToggle />
        <Link
          href={account.href}
          className="hidden min-h-12 items-center rounded-full border-[3px] border-white px-5 font-bold hover:bg-white hover:text-ink lg:flex"
        >
          {account.label}
        </Link>
        <button
          ref={menuButton}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
          className="min-h-12 cursor-pointer rounded-full border-[3px] border-white px-4 font-bold max-[359px]:px-2.5 hover:bg-white hover:text-ink lg:hidden"
        >
          {open ? t.nav.close : t.nav.menu}
        </button>
      </div>

      <nav
        id="mobile-menu"
        aria-label={t.nav.main}
        hidden={!open}
        className="on-light absolute inset-x-0 top-full border-y-[3px] border-ink bg-white text-ink lg:hidden"
      >
        <ul className="shell divide-y-[3px] divide-ink">
          {[...links, account].map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="tight flex min-h-16 items-center text-2xl hover:text-blue"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
