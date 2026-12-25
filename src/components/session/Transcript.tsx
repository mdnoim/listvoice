"use client";

import { useEffect, useRef } from "react";
import { useLanguage } from "@/components/site/LanguageProvider";
import type { Message } from "@/lib/listing/draft";

export function Transcript({ messages, repName }: { messages: Message[]; repName: string }) {
  const { t } = useLanguage();
  const box = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const last = messages.at(-1);

  // Follow the conversation, unless the reader has scrolled up.
  useEffect(() => {
    if (pinned.current && box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [messages.length, last?.text]);

  return (
    <div
      ref={box}
      role="log"
      aria-label={t.session.transcript}
      tabIndex={0}
      onScroll={({ currentTarget: el }) => {
        pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
      }}
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 -outline-offset-3 [mask-image:linear-gradient(to_bottom,transparent,black_1.5rem)] lg:px-10"
    >
      <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-end gap-5 pt-8 pb-5">
        {messages.map((message) => (
          <div key={message.id} className={message.role === "you" ? "max-w-[85%] self-end" : "max-w-[92%]"}>
            <p className={message.role === "you" ? "sr-only" : "font-bold"}>
              {message.role === "you" ? t.session.you : repName}
            </p>
            <p
              className={
                message.role === "you"
                  ? "rounded-3xl rounded-br-md border-[3px] border-ink bg-white px-5 py-2.5 text-lg leading-snug text-ink"
                  : "text-[1.375rem] leading-snug tracking-[-0.01em]"
              }
            >
              {message.text || "…"}
              {message.interrupted && " …"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
