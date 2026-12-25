"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useLanguage } from "@/components/site/LanguageProvider";
import { PlusIcon } from "@/components/ui/icons";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function Faq() {
  const { t } = useLanguage();
  const [open, setOpen] = useState<number | null>(0);
  const reduced = useReducedMotion();

  return (
    <section id="questions" className="on-light bg-white py-20 lg:py-32">
      <div className="shell grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <h2 className="tight text-title">{t.faq.title}</h2>
        <div className="border-b-[3px] border-ink">
          {t.faq.items.map((item, index) => {
            const isOpen = open === index;
            return (
              <div key={index} className="border-t-[3px] border-ink">
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${index}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${index}`}
                    onClick={() => setOpen(isOpen ? null : index)}
                    className="flex min-h-18 w-full cursor-pointer items-center justify-between gap-6 py-4 text-left text-[clamp(1.25rem,1.9vw,1.75rem)] leading-tight font-bold tracking-[-0.02em] hover:text-blue"
                  >
                    {item.q}
                    <PlusIcon
                      className={`size-7 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-45" : ""}`}
                    />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-a-${index}`}
                      role="region"
                      aria-labelledby={`faq-q-${index}`}
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ duration: reduced ? 0 : 0.25, ease: [0.2, 0.8, 0.2, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[60ch] pb-7 text-lead">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
