"use client";

import { useLanguage } from "@/components/site/LanguageProvider";
import { PillButton } from "@/components/ui/PillButton";

export function TwoLanguages() {
  const { t, setLang } = useLanguage();
  const copy = t.languages;

  return (
    <section id="languages" className="on-dark bg-blue py-20 text-white lg:py-32">
      <div className="shell">
        <h2 className="tight max-w-[13ch] text-title">{copy.title}</h2>
        <div className="mt-8 flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-[48ch] text-lead">{copy.lead}</p>
          <PillButton tone="lime" lang={copy.switchLang} onClick={() => setLang(copy.switchLang)}>
            {copy.switch}
          </PillButton>
        </div>

        <figure className="mt-14 border-t-[3px] border-white pt-8 lg:mt-20 lg:pt-10">
          <figcaption>{copy.said}</figcaption>
          <blockquote
            lang="es"
            className="mt-4 max-w-[30ch] text-[clamp(1.75rem,4vw,3.75rem)] leading-[1.05] font-bold tracking-[-0.03em] text-lime"
          >
            {copy.quote}
          </blockquote>
        </figure>

        <p className="mt-14 lg:mt-20">{copy.get}</p>
        <div className="mt-4 grid rounded-card border-[3px] border-ink bg-white text-ink md:grid-cols-2">
          {[
            { lang: "en", label: copy.enLabel, text: copy.enText },
            { lang: "es", label: copy.esLabel, text: copy.esText },
          ].map((version) => (
            <div
              key={version.lang}
              lang={version.lang}
              className="p-6 not-last:border-b-[3px] not-last:border-ink md:not-last:border-r-[3px] md:not-last:border-b-0 lg:p-10"
            >
              <h3 className="tight text-heading">{version.label}</h3>
              <p className="mt-4 max-w-[44ch] text-lead">{version.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
