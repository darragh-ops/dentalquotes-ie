import { useId, useState, type FormEvent } from "react";
import { LEAD_WEBHOOK_URL } from "../config";
import {
  TIMELINES,
  TREATMENTS,
  labelFor,
  makeReference,
  normaliseMobile,
  scoreLead,
  validEmail,
  validMobile,
} from "../lib/quiz";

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
            Download: 5 Costly Mistakes When Choosing a Dental Clinic (2027 PDF)
          </a>
        </p>
        <p className="guide-small">5 pages, including the printable 3-clinic quote comparison worksheet on the last page.</p>
        <StepTwoQuote email={email.trim()} treatment={treatment} sourcePage={sourcePage} privacyHref={base + "privacy/"} />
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

const COUNTIES = [
  "Carlow", "Cavan", "Clare", "Cork", "Donegal", "Dublin", "Galway", "Kerry", "Kildare",
  "Kilkenny", "Laois", "Leitrim", "Limerick", "Longford", "Louth", "Mayo", "Meath",
  "Monaghan", "Offaly", "Roscommon", "Sligo", "Tipperary", "Waterford", "Westmeath", "Wexford", "Wicklow",
];

const STEP2_TIMELINES = [
  { id: "now", label: "Within 2 weeks" },
  { id: "soon", label: "1 to 3 months" },
  { id: "research", label: "Just planning" },
] as const;

const STEP2_CONSENT = "Yes, pass my details to one vetted Irish dental clinic in my area";

function StepTwoQuote({
  email,
  treatment,
  sourcePage,
  privacyHref,
}: {
  email: string;
  treatment: string;
  sourcePage: string;
  privacyHref: string;
}) {
  const id = useId();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [county, setCounty] = useState("");
  const [timeline, setTimeline] = useState("");
  const [askOffers, setAskOffers] = useState(true);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [reference, setReference] = useState("");
  const treatmentLabel = TREATMENTS.find((option) => option.id === treatment)?.label ?? "";

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) next.fullName = "Please enter your full name.";
    if (!validMobile(phone)) next.phone = "Please enter an Irish mobile number, e.g. 087 123 4567.";
    if (!county) next.county = "Please choose your county or city.";
    if (!timeline) next.timeline = "Please choose a timeline.";
    if (!consent) next.consent = "Please tick the box if you want your details passed to one clinic.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const ref = makeReference();
    const { score, tier } = scoreLead({ treatment, scope: "", budget: "", timeline });
    const timelineLabel = STEP2_TIMELINES.find((option) => option.id === timeline)?.label ?? labelFor(TIMELINES, timeline);
    const payload = {
      leadType: "quote_request",
      reference: ref,
      submittedAt: new Date().toISOString(),
      tier,
      score,
      treatmentId: treatment,
      treatment: treatmentLabel,
      scope: "",
      location: county,
      area: "",
      budget: "",
      timeline: timelineLabel,
      fullName: fullName.trim(),
      phone: normaliseMobile(phone),
      email,
      contactMethod: "",
      consent: true,
      consentText: STEP2_CONSENT,
      askAboutOffers: askOffers,
      page: sourcePage || window.location.pathname,
      source: "dentalquotes.ie (post-guide)",
    };

    setStatus("sending");
    try {
      await postLead(payload, "dq-enquiries");
      setReference(ref);
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="step2" aria-live="polite">
        <p className="step2-kicker">Optional step 2</p>
        <h3>Thank you. We have your quote request.</h3>
        <p>
          Your reference is <strong>{reference}</strong>. We will introduce you to one Dental Council registered clinic
          in your area. There is no obligation to book.
        </p>
      </div>
    );
  }

  return (
    <form className="step2" onSubmit={submit} noValidate>
      <p className="step2-kicker">A local introduction, if you want one</p>
      <h3>Want us to put you in touch with a reputable local clinic so you don&apos;t get overcharged?</h3>
      <p>
        Add your name, phone number, and county below and we&apos;ll introduce you to one Dental
        Council registered clinic in your area, so you can compare a clear written quote. Free, and no obligation.
      </p>
      <p className="step2-kept">
        We will use the email you already entered{email ? <> (<strong>{email}</strong>)</> : null}
        {treatmentLabel ? <> and the treatment <strong>{treatmentLabel}</strong></> : null}.
      </p>
      <label className="dq-field" htmlFor={id + "-name"}>
        <span>Full name</span>
        <input id={id + "-name"} value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" />
        {errors.fullName ? <em>{errors.fullName}</em> : null}
      </label>
      <div className="step2-row">
        <label className="dq-field" htmlFor={id + "-phone"}>
          <span>Irish mobile</span>
          <input
            id={id + "-phone"}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            inputMode="tel"
            autoComplete="tel"
            placeholder="087 123 4567"
          />
          {errors.phone ? <em>{errors.phone}</em> : null}
        </label>
        <label className="dq-field" htmlFor={id + "-county"}>
          <span>County or city</span>
          <select id={id + "-county"} value={county} onChange={(event) => setCounty(event.target.value)}>
            <option value="">Choose one</option>
            {COUNTIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          {errors.county ? <em>{errors.county}</em> : null}
        </label>
      </div>
      <label className="dq-field" htmlFor={id + "-timeline"}>
        <span>Timeline</span>
        <select id={id + "-timeline"} value={timeline} onChange={(event) => setTimeline(event.target.value)}>
          <option value="">Choose one</option>
          {STEP2_TIMELINES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        {errors.timeline ? <em>{errors.timeline}</em> : null}
      </label>
      <label className="dq-consent dq-offers">
        <input type="checkbox" checked={askOffers} onChange={(event) => setAskOffers(event.target.checked)} />
        <span>Ask clinic about new-patient consultation offers or payment plans</span>
      </label>
      <label className="dq-consent">
        <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
        <span>
          {STEP2_CONSENT}. <a href={privacyHref}>Privacy</a>
        </span>
      </label>
      {errors.consent ? <em className="dq-error">{errors.consent}</em> : null}
      <button type="submit" className="guide-submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Ask for one local quote"}
      </button>
      {status === "error" ? <p className="dq-error">Something went wrong sending your enquiry. Please try again in a moment.</p> : null}
    </form>
  );
}
