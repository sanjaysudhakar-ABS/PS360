import { siteConfig } from "@/lib/site-config";

/**
 * Whether the reCAPTCHA checkbox is switched on for this build.
 *
 * Lives in its own module (no "use client") so that server components — the
 * diagnostic page's hidden static form — can read it as a plain boolean rather
 * than as a client reference.
 */
export const recaptchaEnabled = siteConfig.forms.recaptchaSiteKey.length > 0;
