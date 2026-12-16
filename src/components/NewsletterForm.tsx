"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { RecaptchaField, useRecaptcha } from "@/lib/recaptcha";
import { recaptchaEnabled } from "@/lib/recaptcha-config";

type Status = "idle" | "submitting" | "success" | "error";

export function NewsletterForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState(
    "Please enter a valid email and try again.",
  );
  // The footer renders on every page, so the reCAPTCHA script is only fetched
  // once someone actually engages with the signup field.
  const [engaged, setEngaged] = useState(false);
  const recaptcha = useRecaptcha({ active: engaged, theme: "dark" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get("email")?.toString() ?? "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage("Please enter a valid email and try again.");
      setStatus("error");
      return;
    }
    if (!recaptcha.satisfied) {
      setErrorMessage(
        recaptcha.loadFailed
          ? "The spam check could not load. Please reload the page and try again."
          : "Please tick the box below to confirm you're not a robot.",
      );
      setStatus("error");
      return;
    }

    setStatus("submitting");
    try {
      const body = new URLSearchParams();
      formData.forEach((value, key) => body.append(key, value.toString()));
      // Netlify verifies this token server-side before accepting the form.
      if (recaptchaEnabled) {
        body.set("g-recaptcha-response", recaptcha.token);
      }
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      if (!response.ok) throw new Error(`Failed with ${response.status}`);
      setStatus("success");
    } catch (error) {
      console.error("Newsletter signup failed:", error);
      // The used token is single-use; clear it so a retry gets a fresh one.
      recaptcha.reset();
      setErrorMessage(
        "Something went wrong signing you up. Please try again shortly.",
      );
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <p className="mt-3 flex items-center gap-2 text-sm text-emerald-400">
        <CheckCircle2 className="h-4 w-4" />
        You&apos;re on the list — we&apos;ll be in touch when we publish.
      </p>
    );
  }

  return (
    <form
      name="newsletter"
      method="POST"
      data-netlify="true"
      netlify-honeypot="bot-field"
      data-netlify-recaptcha={recaptchaEnabled ? "true" : undefined}
      onSubmit={handleSubmit}
      onFocus={() => setEngaged(true)}
      className="mt-3"
      noValidate
    >
      <input type="hidden" name="form-name" value="newsletter" />
      <div className="hidden" aria-hidden="true">
        <input name="bot-field" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex gap-2">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          placeholder="you@company.com"
          autoComplete="email"
          className="w-full rounded-md border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 outline-none focus:border-accent-400"
        />
        <button
          type="submit"
          disabled={status === "submitting"}
          className="shrink-0 rounded-md bg-accent-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-400 disabled:opacity-70"
        >
          {status === "submitting" ? "…" : "Notify me"}
        </button>
      </div>
      <RecaptchaField
        containerRef={recaptcha.containerRef}
        shouldRender={recaptcha.shouldRender}
        className="mt-3"
      />
      {status === "error" && (
        <p className="mt-2 text-xs text-red-400">{errorMessage}</p>
      )}
    </form>
  );
}
