"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { useLanguage } from "@/components/site/LanguageProvider";
import { CheckIcon } from "@/components/ui/icons";

type Tone = "warm" | "luxury" | "concise";
const TONES: Tone[] = ["warm", "luxury", "concise"];

function Step({
  number,
  title,
  body,
  children,
}: {
  number: number;
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <li className="grid gap-x-8 gap-y-6 border-t-[3px] border-ink py-9 sm:grid-cols-[auto_1fr] lg:grid-cols-[minmax(0,2.4fr)_minmax(0,4fr)_minmax(0,5.6fr)] lg:py-14">
      <span
        aria-hidden
        className="text-[clamp(6rem,14vw,13rem)] leading-[0.74] font-bold tracking-[-0.06em] text-blue"
      >
        {number}
      </span>
      <div>
        <h3 className="tight text-heading">{title}</h3>
        <p className="mt-4 max-w-[34ch] text-lead">{body}</p>
      </div>
      <div className="sm:col-span-2 lg:col-span-1">{children}</div>
    </li>
  );
}

export function HowItWorks() {
  const { t } = useLanguage();
  const [tone, setTone] = useState<Tone>("warm");
  const { talk, review, publish } = t.how;

  return (
    <section id="how" className="on-light scroll-mt-4 bg-white pt-24 pb-14 lg:pt-36 lg:pb-20">
      <div className="shell">
        <h2 className="tight max-w-[12ch] text-title">{t.how.title}</h2>
        <ol className="mt-12 lg:mt-20">
          <Step number={1} title={talk.title} body={talk.body}>
            <ul aria-label={talk.listLabel} className="flex flex-wrap gap-2">
              {talk.items.map((item) => (
                <li
                  key={item}
                  className="rounded-full border-2 border-ink px-4 py-1.5 text-[clamp(1.0625rem,1.5vw,1.375rem)] font-bold tracking-[-0.015em]"
                >
                  {item}
                </li>
              ))}
            </ul>
          </Step>

          <Step number={2} title={review.title} body={review.body}>
            <div className="rounded-card border-[3px] border-ink">
              <div
                role="group"
                aria-label={review.toneLabel}
                className="flex border-b-[3px] border-ink p-1.5"
              >
                {TONES.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={tone === option}
                    onClick={() => setTone(option)}
                    className="relative min-h-11 flex-1 cursor-pointer rounded-full px-3 font-bold hover:text-blue aria-pressed:text-white"
                  >
                    {tone === option && (
                      <motion.span
                        layoutId="tone"
                        transition={{ type: "spring", stiffness: 500, damping: 38 }}
                        className="absolute inset-0 rounded-full bg-blue"
                      />
                    )}
                    <span className="relative">{review.tones[option].label}</span>
                  </button>
                ))}
              </div>
              {/* All three texts share one grid cell, so the card never changes height. */}
              <div aria-live="polite" className="grid p-6 text-lead lg:p-8">
                {TONES.map((option) => (
                  <p
                    key={option}
                    className={`col-start-1 row-start-1 ${tone === option ? "" : "invisible"}`}
                  >
                    {review.tones[option].text}
                  </p>
                ))}
              </div>
            </div>
          </Step>

          <Step number={3} title={publish.title} body={publish.body}>
            <ol className="relative">
              {publish.steps.map((step, index) => {
                const last = index === publish.steps.length - 1;
                return (
                  <li key={step.label} className="relative flex gap-5 pb-8 last:pb-0">
                    {!last && (
                      <span aria-hidden className="absolute top-10 bottom-0 left-[1.3125rem] w-[3px] bg-ink" />
                    )}
                    <span
                      aria-hidden
                      className={`grid size-11 shrink-0 place-items-center rounded-full border-[3px] border-ink ${
                        last ? "bg-white" : "bg-ink text-lime"
                      }`}
                    >
                      {!last && <CheckIcon />}
                    </span>
                    <div className="pt-1.5">
                      <p className="text-[clamp(1.25rem,1.9vw,1.75rem)] leading-tight font-bold tracking-[-0.02em]">
                        {step.label}
                      </p>
                      <p className="mt-1">{step.note}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Step>
        </ol>
      </div>
    </section>
  );
}
