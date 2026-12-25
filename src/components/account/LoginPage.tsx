"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/components/site/LanguageProvider";
import { PillButton, PillLink } from "@/components/ui/PillButton";
import { INPUT } from "@/components/ui/fields";
import { DEMO, useAccount } from "@/lib/account/account";
import { emailLink, enterDemo, logIn, logOut, signUp, type AuthError } from "@/lib/account/session";
import { fill } from "@/lib/i18n";
import { useEmailAccounts } from "./AccountProvider";

type Notice = { kind: "error"; code: AuthError } | { kind: "link" | "confirm"; email: string };

export function LoginPage({ linkExpired }: { linkExpired: boolean }) {
  const { t, lang } = useLanguage();
  const a = t.account;
  const router = useRouter();
  const account = useAccount();
  const emailAccounts = useEmailAccounts();
  const [signingUp, setSigningUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [logOutFailed, setLogOutFailed] = useState(false);

  const openDemo = () => {
    enterDemo(lang);
    router.push("/listings");
  };

  const submit = async () => {
    setBusy(true);
    setNotice(null);
    const result = signingUp ? await signUp(email, password) : await logIn(email, password, lang);
    setBusy(false);
    if (!result.ok) return setNotice({ kind: "error", code: result.error });
    if (signingUp && !result.user) return setNotice({ kind: "confirm", email: email.trim() });
    router.push("/listings");
  };

  const sendLink = async () => {
    setBusy(true);
    setNotice(null);
    const result = await emailLink(email);
    setBusy(false);
    setNotice(result.ok ? { kind: "link", email: email.trim() } : { kind: "error", code: result.error });
  };

  const message = !notice
    ? linkExpired
      ? a.linkExpired
      : ""
    : notice.kind === "error"
      ? a.errors[notice.code]
      : fill(notice.kind === "link" ? a.linkSent : a.confirmSent, { email: notice.email });
  const failed = notice?.kind === "error";

  return (
    <main id="content" className="on-dark bg-blue text-white">
      <div className="shell grid gap-10 py-12 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div className="flex flex-col justify-between gap-10">
          <div>
            <h1 className="tight max-w-[9ch] text-title">{signingUp ? a.titleSignup : a.title}</h1>
            {emailAccounts && <p className="mt-6 max-w-[34ch] text-lead">{a.lead}</p>}
          </div>
          <section
            aria-labelledby="demo-title"
            className="rounded-card border-[3px] border-ink bg-lime p-6 text-ink lg:p-8"
          >
            <h2 id="demo-title" className="tight text-heading">
              {a.demoTitle}
            </h2>
            <p className="mt-3 max-w-[44ch]">{a.demoBody}</p>
            <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
              <PillButton tone="ink" onClick={openDemo}>
                {a.demoCta}
              </PillButton>
              <dl className="grid gap-x-3 leading-snug sm:grid-cols-[auto_1fr]">
                <dt>{a.email}</dt>
                <dd className="font-bold">{DEMO.email}</dd>
                <dt>{a.password}</dt>
                <dd className="font-bold">{DEMO.password}</dd>
              </dl>
            </div>
          </section>
        </div>

        <div className="on-light self-center rounded-card border-[3px] border-ink bg-white p-6 text-ink lg:p-10">
          {account.kind !== "guest" ? (
            <>
              <p className="text-lead font-bold">{fill(a.already, { email: account.email })}</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <PillLink tone="ink" href="/listings">
                  {a.toListings}
                </PillLink>
                <PillButton tone="white" onClick={async () => setLogOutFailed(!(await logOut()))}>
                  {a.logOut}
                </PillButton>
              </div>
              <p role="alert" className={logOutFailed ? "mt-4 font-bold" : ""}>
                {logOutFailed && a.logOutFailed}
              </p>
            </>
          ) : (
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                void submit();
              }}
            >
              <label className="block">
                <span className="mb-2 block font-bold">{a.email}</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={failed || undefined}
                  aria-describedby="login-message"
                  className={INPUT}
                />
              </label>
              <label className="mt-5 block">
                <span className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="font-bold">{a.password}</span>
                  {signingUp && <span className="text-base">{a.passwordHint}</span>}
                </span>
                <input
                  type="password"
                  name="password"
                  autoComplete={signingUp ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-invalid={failed || undefined}
                  aria-describedby="login-message"
                  className={INPUT}
                />
              </label>

              <p
                id="login-message"
                role={failed ? "alert" : "status"}
                className={
                  message ? "mt-5 rounded-2xl bg-ink px-4 py-3 leading-snug font-bold text-white" : ""
                }
              >
                {message}
              </p>

              <PillButton tone="lime" type="submit" disabled={busy} className="mt-6 w-full">
                {busy ? a.working : signingUp ? a.signUp : a.logIn}
              </PillButton>
              {emailAccounts ? (
                <div className="mt-4 flex flex-col items-start">
                  <button
                    type="button"
                    onClick={() => {
                      setSigningUp(!signingUp);
                      setNotice(null);
                    }}
                    className="min-h-11 cursor-pointer text-left font-bold underline decoration-2 underline-offset-4 hover:text-blue"
                  >
                    {signingUp ? a.toLogin : a.toSignup}
                  </button>
                  {!signingUp && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={sendLink}
                      className="min-h-11 cursor-pointer text-left font-bold underline decoration-2 underline-offset-4 hover:text-blue"
                    >
                      {a.sendLink}
                    </button>
                  )}
                </div>
              ) : (
                <p className="mt-5 leading-snug">{a.noAccounts}</p>
              )}
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
