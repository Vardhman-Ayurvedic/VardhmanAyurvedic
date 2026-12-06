"use client";

import { useActionState } from "react";
import { Mail } from "lucide-react";
import { sendLoginCode, verifyLoginCode, type LoginState } from "@/app/account/actions";
import { inputCls, labelCls } from "@/components/forms/enquiry-form";

export function LoginForm({ next }: { next: string }) {
  const [sent, send, sending] = useActionState<LoginState, FormData>(sendLoginCode, { step: "email", next });
  const [verified, verify, verifying] = useActionState<LoginState, FormData>(verifyLoginCode, { step: "code", next });

  const onCodeStep = sent.step === "code";
  const email = sent.email ?? "";

  return (
    <div className="card mx-auto max-w-md p-8 sm:p-10">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sage-soft text-forest"><Mail className="h-6 w-6" /></span>
      <h1 className="mt-5 font-serif text-3xl text-forest">{onCodeStep ? "Check your email" : "Log in or sign up"}</h1>
      <p className="mt-2 text-sm text-muted">
        {onCodeStep ? (
          <>We sent a login code to <span className="font-semibold text-forest">{email}</span>.</>
        ) : (
          "Enter your email and we will send you a login code. New here? An account is created automatically."
        )}
      </p>

      {!onCodeStep ? (
        <form action={send} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={next} />
          <label className="block">
            <span className={labelCls}>Email</span>
            <input name="email" type="email" required autoComplete="email" autoFocus className={inputCls} placeholder="you@example.com" defaultValue={email} />
          </label>
          {sent.error && <p className="text-sm text-rx">{sent.error}</p>}
          <button disabled={sending} className="h-12 w-full rounded-full bg-forest font-semibold text-ivory hover:bg-forest-deep disabled:opacity-60">
            {sending ? "Sending code..." : "Send login code"}
          </button>
        </form>
      ) : (
        <>
          <form action={verify} className="mt-6 space-y-4">
            <input type="hidden" name="next" value={next} />
            <input type="hidden" name="email" value={email} />
            <label className="block">
              <span className={labelCls}>Login code</span>
              <input name="code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} autoFocus className={`${inputCls} text-center text-2xl tracking-[0.35em]`} placeholder="Enter code" />
            </label>
            {verified.error && <p className="text-sm text-rx">{verified.error}</p>}
            <button disabled={verifying} className="h-12 w-full rounded-full bg-forest font-semibold text-ivory hover:bg-forest-deep disabled:opacity-60">
              {verifying ? "Checking..." : "Log in"}
            </button>
          </form>
          <form action={send} className="mt-4 text-center">
            <input type="hidden" name="next" value={next} />
            <input type="hidden" name="email" value={email} />
            <button disabled={sending} className="text-sm font-semibold text-earth-deep underline disabled:opacity-60">
              {sending ? "Sending..." : "Resend code"}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
