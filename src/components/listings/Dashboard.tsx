"use client";

import { useRef, useState } from "react";
import { SaveLabel } from "@/components/account/SaveLabel";
import { useLanguage } from "@/components/site/LanguageProvider";
import { PlusIcon } from "@/components/ui/icons";
import { PillButton, PillLink } from "@/components/ui/PillButton";
import { useAccount } from "@/lib/account/account";
import { logOut } from "@/lib/account/session";
import { fill } from "@/lib/i18n";
import { duplicateDraft, type ListingDraft } from "@/lib/listing/draft";
import { putDraft, removeDraft, useDrafts } from "@/lib/listing/store";
import { forgetPhoto } from "@/lib/listing/sync";
import { ListingCard } from "./ListingCard";

export function Dashboard() {
  const { t } = useLanguage();
  const l = t.listings;
  const account = useAccount();
  const drafts = useDrafts();
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState<ListingDraft | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const keep = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const all = Object.values(drafts ?? {}).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const groups = [
    { id: "draft", title: l.drafts, items: all.filter((draft) => draft.status === "draft") },
    { id: "ready", title: l.ready, items: all.filter((draft) => draft.status === "ready_for_review") },
  ];
  const nameOf = (draft: ListingDraft | null) => draft?.fields.address ?? t.choose.untitled;

  const duplicate = (draft: ListingDraft) => {
    putDraft(duplicateDraft(draft, crypto.randomUUID()));
    setNotice(l.duplicated);
    window.scrollTo({ top: 0 });
  };

  const confirmDelete = () => {
    if (!deleting) return;
    removeDraft(deleting.id);
    deleting.photos.forEach((photo) => forgetPhoto(photo.id));
    setNotice(fill(l.removed, { name: nameOf(deleting) }));
    dialog.current?.close();
    // The button that opened the dialog is gone, so focus needs somewhere to go.
    heading.current?.focus();
  };

  return (
    <main id="content" className="on-light bg-mist">
      <div className="on-dark bg-blue text-white">
        <div className="shell pt-10 pb-12 lg:pt-16 lg:pb-16">
          <p className="font-bold text-lime">{t.footer.concept}</p>
          <div className="mt-5 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <h1 ref={heading} tabIndex={-1} className="tight text-title outline-none">
              {l.title}
            </h1>
            <PillLink tone="lime" href="/representatives">
              <PlusIcon />
              {l.create}
            </PillLink>
          </div>
          <div className="mt-8 flex flex-col gap-x-6 gap-y-3 border-t-[3px] border-white pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p>
              {account.kind === "user" ? (
                <>
                  <b>{account.email}</b> <br className="sm:hidden" />
                  <span className="sm:ml-3">
                    <SaveLabel />
                  </span>
                </>
              ) : account.kind === "demo" ? (
                l.demo
              ) : (
                l.guest
              )}
            </p>
            {account.kind === "guest" ? (
              <PillLink tone="outline" className="min-h-12! py-2! text-base!" href="/login">
                {t.nav.login}
              </PillLink>
            ) : (
              <PillButton
                tone="outline"
                className="min-h-12! py-2! text-base!"
                onClick={async () => setNotice((await logOut()) ? "" : t.account.logOutFailed)}
              >
                {t.account.logOut}
              </PillButton>
            )}
          </div>
        </div>
      </div>

      <div className="shell min-h-[50vh] pt-8 pb-20 lg:pt-12 lg:pb-28">
        <p
          role="status"
          className={notice ? "mb-8 rounded-2xl bg-ink px-5 py-3 font-bold text-white" : "sr-only"}
        >
          {notice}
        </p>

        {drafts === undefined ? (
          <p className="text-lead">{l.loading}</p>
        ) : all.length === 0 ? (
          <div className="py-10">
            <h2 className="tight text-title">{l.emptyTitle}</h2>
            <p className="mt-5 max-w-[40ch] text-lead">{l.emptyBody}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <PillLink tone="ink" href="/representatives">
                {l.create}
              </PillLink>
              {account.kind === "guest" && (
                <PillLink tone="white" href="/login">
                  {t.account.demoCta}
                </PillLink>
              )}
            </div>
          </div>
        ) : (
          groups
            .filter(({ items }) => items.length > 0)
            .map(({ id, title, items }) => (
              <section key={id} aria-labelledby={`group-${id}`} className="mb-14 last:mb-0">
                <h2 id={`group-${id}`} className="tight mb-5 flex items-baseline gap-3 text-heading">
                  {title}
                  <span className="text-blue tabular-nums">{items.length}</span>
                </h2>
                <ul className="grid gap-5">
                  {items.map((draft) => (
                    <ListingCard
                      key={draft.id}
                      draft={draft}
                      onDuplicate={() => duplicate(draft)}
                      onDelete={() => {
                        setDeleting(draft);
                        dialog.current?.showModal();
                        // Enter should never delete by accident.
                        keep.current?.focus();
                      }}
                    />
                  ))}
                </ul>
              </section>
            ))
        )}
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="delete-title"
        className="m-auto w-[min(34rem,calc(100vw-2.5rem))] rounded-card border-[3px] border-ink bg-white p-6 text-ink backdrop:bg-ink/70 lg:p-8"
      >
        <h2 id="delete-title" className="tight text-heading">
          {fill(l.confirmTitle, { name: nameOf(deleting) })}
        </h2>
        <p className="mt-4">{l.confirmBody}</p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <PillButton tone="ink" onClick={confirmDelete}>
            {l.remove}
          </PillButton>
          <PillButton ref={keep} tone="white" onClick={() => dialog.current?.close()}>
            {l.cancel}
          </PillButton>
        </div>
      </dialog>
    </main>
  );
}
