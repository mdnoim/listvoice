"use client";

import { useId, useState } from "react";
import { useLanguage } from "@/components/site/LanguageProvider";
import { CheckIcon, CrossIcon } from "@/components/ui/icons";
import { fill } from "@/lib/i18n";
import { REPRESENTATIVES, formatUsd } from "@/lib/representatives";

const PERCENTS = [2, 2.5, 3];
const MIN = 150_000;
const MAX = 1_500_000;

const flatFee = REPRESENTATIVES[0].priceCents;

export function FlatFee() {
  const { t, lang } = useLanguage();
  const [price, setPrice] = useState(525_000);
  const [percent, setPercent] = useState(3);
  const sliderId = useId();

  const percentFee = price * percent; // price × 100 cents × percent ÷ 100
  const priceLabel = formatUsd(price * 100, lang);

  const rows = [
    { label: fill(t.fee.percentFee, { p: String(percent) }), amount: percentFee, bar: "bg-white" },
    { label: t.fee.flat, amount: flatFee, bar: "bg-lime" },
  ];
  // Bars share one scale: the largest percentage fee the calculator can show.
  const scale = MAX * 3;

  return (
    <section id="fee" className="on-dark scroll-mt-0 bg-ink py-20 text-white lg:py-32">
      <div className="shell">
        <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-end">
          <h2 className="tight max-w-[12ch] text-title">{t.fee.title}</h2>
          <p className="max-w-[36ch] text-lead">{t.fee.lead}</p>
        </div>

        <div className="mt-14 grid gap-x-16 gap-y-12 lg:mt-24 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <div>
            <label htmlFor={sliderId} className="block">
              {t.fee.price}
            </label>
            <output htmlFor={sliderId} className="tight mt-2 block text-[clamp(2.5rem,4.4vw,4rem)] tabular-nums">
              {priceLabel}
            </output>
            <input
              id={sliderId}
              type="range"
              min={MIN}
              max={MAX}
              step={5000}
              value={price}
              aria-valuetext={priceLabel}
              onChange={(event) => setPrice(Number(event.target.value))}
              className="range mt-4"
              style={{ "--fill": `${((price - MIN) / (MAX - MIN)) * 100}%` } as React.CSSProperties}
            />
            <fieldset className="mt-8">
              <legend>{t.fee.percent}</legend>
              <div className="mt-3 flex gap-2">
                {PERCENTS.map((option) => (
                  <label
                    key={option}
                    className="flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-full border-[3px] border-white text-lg font-bold has-checked:bg-white has-checked:text-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-white"
                  >
                    <input
                      type="radio"
                      name="percent"
                      value={option}
                      checked={percent === option}
                      onChange={() => setPercent(option)}
                      className="sr-only"
                    />
                    {option}%
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div>
            <dl className="space-y-10">
              {rows.map((row) => (
                <div key={row.label}>
                  <dt className="text-lead">{row.label}</dt>
                  <dd>
                    <span
                      className={`block text-[clamp(4rem,11vw,10.5rem)] leading-[0.95] font-bold tracking-[-0.055em] tabular-nums ${
                        row.bar === "bg-lime" ? "text-lime" : ""
                      }`}
                    >
                      {formatUsd(row.amount, lang)}
                    </span>
                    <span
                      aria-hidden
                      className={`mt-4 block h-4 rounded-full transition-[width] duration-200 ${row.bar}`}
                      style={{ width: `max(1rem, ${(row.amount / 100 / (scale / 100)) * 100}%)` }}
                    />
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-10 text-heading font-bold tracking-[-0.025em]">
              {fill(t.fee.difference, { amount: formatUsd(percentFee - flatFee, lang) })}
            </p>
            <p className="mt-4 max-w-[62ch]">{t.fee.fine}</p>
          </div>
        </div>

        <div className="mt-16 grid gap-x-16 gap-y-12 border-t-[3px] border-white pt-10 md:grid-cols-2 lg:mt-24">
          {[
            { title: t.fee.included, items: t.fee.includedItems, icon: <CheckIcon className="mt-0.5 size-6 shrink-0 text-lime" /> },
            { title: t.fee.excluded, items: t.fee.excludedItems, icon: <CrossIcon className="mt-0.5 size-6 shrink-0" /> },
          ].map((group) => (
            <div key={group.title}>
              <h3 className="text-2xl font-bold tracking-[-0.025em]">{group.title}</h3>
              <ul className="mt-5 space-y-3">
                {group.items.map((item) => (
                  <li key={item} className="flex gap-3.5 text-lead">
                    {group.icon}
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
