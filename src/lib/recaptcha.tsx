"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { siteConfig } from "@/lib/site-config";
import { recaptchaEnabled } from "@/lib/recaptcha-config";

// Netlify Forms' reCAPTCHA 2 support, wired up by hand.
//
// Netlify can inject its own widget into forms marked with
// `data-netlify-recaptcha`, but these forms submit through `fetch` rather than
// a native browser POST, so the widget has to be rendered by us and the
// resulting token sent as `g-recaptcha-response` in the request body. Netlify
// verifies that token server-side using SITE_RECAPTCHA_SECRET and rejects the
// submission if it is missing or invalid.
//
// Required environment variables (see README):
//   NEXT_PUBLIC_RECAPTCHA_SITE_KEY - build-time, renders the widget
//   SITE_RECAPTCHA_KEY             - Netlify, same value as above
//   SITE_RECAPTCHA_SECRET          - Netlify, the reCAPTCHA secret key
//
// With NEXT_PUBLIC_RECAPTCHA_SITE_KEY unset, `recaptchaEnabled` is false: no
// widget renders, no `data-netlify-recaptcha` attribute reaches the deployed
// HTML, and the forms behave exactly as they did before. That keeps the site
// working if the keys are ever removed, and lets this code ship before the
// keys are configured.

type Grecaptcha = {
  render: (element: HTMLElement, options: Record<string, unknown>) => number;
  reset: (widgetId?: number) => void;
};

const SITE_KEY = siteConfig.forms.recaptchaSiteKey;

const ONLOAD_CALLBACK = "__ps360RecaptchaOnload";

let loader: Promise<Grecaptcha> | null = null;

function getGrecaptcha(): Grecaptcha | undefined {
  return (window as unknown as { grecaptcha?: Grecaptcha }).grecaptcha;
}

function loadRecaptcha(): Promise<Grecaptcha> {
  if (loader) return loader;

  loader = new Promise<Grecaptcha>((resolve, reject) => {
    const existing = getGrecaptcha();
    if (existing?.render) {
      resolve(existing);
      return;
    }

    (window as unknown as Record<string, unknown>)[ONLOAD_CALLBACK] = () => {
      const grecaptcha = getGrecaptcha();
      if (grecaptcha?.render) {
        resolve(grecaptcha);
      } else {
        reject(new Error("reCAPTCHA loaded without a render function"));
      }
    };

    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?onload=${ONLOAD_CALLBACK}&render=explicit`;
    script.async = true;
    script.defer = true;
    script.onerror = () => reject(new Error("Failed to load reCAPTCHA"));
    document.head.appendChild(script);
  });

  return loader;
}

/**
 * Renders a reCAPTCHA 2 checkbox into `containerRef` and tracks its token.
 *
 * Pass `active: false` to defer loading the third-party script until the user
 * actually engages with the form — used by the footer newsletter signup, which
 * is present on every page. Pass `theme: "dark"` on dark backgrounds.
 */
export function useRecaptcha({
  active = true,
  theme = "light",
}: { active?: boolean; theme?: "light" | "dark" } = {}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<number | null>(null);
  const [token, setToken] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);

  const shouldRender = recaptchaEnabled && active;

  useEffect(() => {
    if (!shouldRender) return;

    let cancelled = false;
    loadRecaptcha()
      .then((grecaptcha) => {
        if (cancelled || widgetIdRef.current !== null) return;
        const container = containerRef.current;
        if (!container) return;
        widgetIdRef.current = grecaptcha.render(container, {
          sitekey: SITE_KEY,
          theme,
          callback: (value: string) => setToken(value),
          "expired-callback": () => setToken(""),
          "error-callback": () => setToken(""),
        });
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [shouldRender, theme]);

  const reset = useCallback(() => {
    setToken("");
    const grecaptcha = getGrecaptcha();
    if (grecaptcha && widgetIdRef.current !== null) {
      grecaptcha.reset(widgetIdRef.current);
    }
  }, []);

  /** True when the form may be submitted as far as the captcha is concerned. */
  const satisfied = !recaptchaEnabled || token.length > 0;

  return { containerRef, token, reset, satisfied, loadFailed, shouldRender };
}

/** The element the checkbox renders into. Renders nothing when disabled. */
export function RecaptchaField({
  containerRef,
  shouldRender,
  className,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
  shouldRender: boolean;
  className?: string;
}) {
  if (!recaptchaEnabled) return null;
  return (
    <div
      ref={containerRef}
      className={className}
      aria-hidden={!shouldRender ? true : undefined}
    />
  );
}
