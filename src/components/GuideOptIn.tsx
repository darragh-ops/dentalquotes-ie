import { useId, useState, type FormEvent } from "react";
import { LEAD_WEBHOOK_URL } from "../config";
import { TREATMENTS, validEmail } from "../lib/quiz";

export const GUIDE_PDF = "guides/irish-dental-buyers-guide-2026.pdf";

type Props = { base: string; sourcePage: string; defaultTreatment?: string };

/** Sends a payload to the leads webhook, or keeps it in localStorage while the webhook is not configured. */
export async function postLead(payload: Record<string, unknown>, localKey: string) {
  const webhook = LEAD_WEBHOOK_URL.trim();
  if (webhook) {
    await fetch(webhook, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
    return;
  }
  console.info("LEAD_WEBHOOK_URL is not set yet. Kept locally:", payload);
  try {
    const saved = JSON.parse(localStorage.getItem(localKey) || "[]") as unknown[];
    saved.push(payload);
    localStorage.setItem(localKey, JSON.stringify(saved));
  } catch {
    // Storage can be unavailable in private browsing.
  }
}

export function GuideOptIn({ base, sourcePage, defaultTreatment }: Props) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [treatment, setTreatment] = useState(defaultTreatment ?? "");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const href = base + GUIDE_PDF;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!validEmail(email)) next.email = "Please enter a valid email address.";
    if (!consent) next.consent = "Please tick the box to confirm you would like the guide.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setStatus("sending");
    const payload = {
      leadType: "guide_download",
      email: email.trim(),
      treatment: TREATMENTS.find((option) => option.id === treatment)?.label ?? "",
      sourcePage,
      consent: true,
      consentText: "Send me the PDF guide",
      submittedAt: new Date().toISOString(),
      source: "dentalquotes.ie",
    };
    try {
      await postLead(payload, "dq-guide-downloads");
    } catch {
      // The guide is free either way; still unlock it if logging fails.
    }
    setStatus("done");
  }

  if (status === "done") {
    return (
      <div className="guide-done" aria-live="polite">
        <p className="dq-kicker">Your guide is ready</p>
        <p>
          <a className="guide-download" href={href} download>
            Download: 5 Costly Mistakes When Choosing a Dental Clinic (2026 PDF)
          </a>
        </p>
        <p className="guide-small">5 pages, including the printable 3-clinic quote comparison worksheet on the last page.</p>
      </div>
    );
  }

  return (
    <form className="guide-form" onSubmit={submit} noValidate>
      <div className="guide-fields">
        <label className="dq-field" htmlFor={id + "-email"}>
          <span>Email address</span>
          <input
            id={id + "-email"}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
          />
          {errors.email ? <em>{errors.email}</em> : null}
        </label>
        <label className="dq-field" htmlFor={id + "-treatment"}>
          <span>Treatment you are looking into (optional)</span>
          <select id={id + "-treatment"} value={treatment} onChange={(event) => setTreatment(event.target.value)}>
            <option value="">Choose if you like</option>
            {TREATMENTS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="dq-consent">
        <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
        <span>
          Send me the PDF guide. DentalQuotes.ie will keep my email to send the guide and record which guide was
          requested. We do not pass guide requests to clinics. <a href={base + "privacy/"}>Privacy</a>
        </span>
      </label>
      {errors.consent ? <em className="dq-error">{errors.consent}</em> : null}
      <button type="submit" className="guide-submit" disabled={status === "sending"}>
        {status === "sending" ? "Preparing…" : "Send me the PDF guide"}
      </button>
    </form>
  );
}
