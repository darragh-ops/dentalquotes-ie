import { useEffect, useState, type FormEvent } from "react";
import { GUIDE_PDF, postLead } from "./GuideOptIn";
import {
  BUDGETS,
  CONSENT_TEXT,
  CONTACT_METHODS,
  LOCATIONS,
  SCOPES,
  TIMELINES,
  TREATMENTS,
  isTreatment,
  labelFor,
  makeReference,
  normaliseMobile,
  scoreLead,
  validEmail,
  validMobile,
  type Option,
} from "../lib/quiz";

type Props = {
  defaultTreatment?: string;
  defaultLocation?: string;
  privacyHref: string;
  guideHref: string;
};

const STEP_TITLES = [
  "What treatment are you thinking about?",
  "What would you like to fix?",
  "Where are you based?",
  "How are you thinking of paying?",
  "When would you like a consultation?",
  "Where should the clinic contact you?",
];

export function Quiz({ defaultTreatment, defaultLocation, privacyHref, guideHref }: Props) {
  const [step, setStep] = useState(isTreatment(defaultTreatment) ? 1 : 0);
  const [treatment, setTreatment] = useState(isTreatment(defaultTreatment) ? (defaultTreatment as string) : "");
  const [scope, setScope] = useState("");
  const [location, setLocation] = useState(
    LOCATIONS.some((option) => option.id === defaultLocation) ? (defaultLocation as string) : "",
  );
  const [area, setArea] = useState("");
  const [budget, setBudget] = useState("");
  const [timeline, setTimeline] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [contactMethod, setContactMethod] = useState("whatsapp");
  const [consent, setConsent] = useState(false);
  const [askOffers, setAskOffers] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [reference, setReference] = useState("");

  const scopeOptions = SCOPES[treatment] ?? SCOPES.unsure;

  // Treatment tiles, location pills and the estimator elsewhere on the page pre-fill the quiz.
  useEffect(() => {
    function onPreset(event: Event) {
      const detail = (event as CustomEvent<{ treatment?: string; location?: string }>).detail ?? {};
      if (detail.location && LOCATIONS.some((option) => option.id === detail.location)) setLocation(detail.location);
      if (isTreatment(detail.treatment)) {
        setTreatment(detail.treatment as string);
        setScope("");
        setStep(1);
        setStatus("idle");
        setErrors({});
      }
    }
    window.addEventListener("dq:preset", onPreset);
    return () => window.removeEventListener("dq:preset", onPreset);
  }, []);

  function choose(setter: (value: string) => void, value: string) {
    setter(value);
    setStep((current) => Math.min(current + 1, 5));
  }

  function choice(options: Option[], current: string, setter: (value: string) => void, name: string) {
    return (
      <div className="dq-options" role="radiogroup" aria-label={name}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={current === option.id}
            className={current === option.id ? "dq-option is-selected" : "dq-option"}
            onClick={() => choose(setter, option.id)}
          >
            <span>{option.label}</span>
            {option.hint ? <small>{option.hint}</small> : null}
          </button>
        ))}
      </div>
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) next.fullName = "Please enter your full name.";
    if (!validMobile(phone)) next.phone = "Please enter an Irish mobile number, e.g. 087 123 4567.";
    if (!validEmail(email)) next.email = "Please enter a valid email address.";
    if (!consent) next.consent = "Please tick the box so we can pass your enquiry to one clinic.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const ref = makeReference();
    const { score, tier } = scoreLead({ treatment, scope, budget, timeline });
    const payload = {
      leadType: "quote_request",
      reference: ref,
      submittedAt: new Date().toISOString(),
      tier,
      score,
      treatmentId: treatment,
      treatment: labelFor(TREATMENTS, treatment),
      scope: labelFor(scopeOptions, scope),
      location: labelFor(LOCATIONS, location),
      area: area.trim(),
      budget: labelFor(BUDGETS, budget),
      timeline: labelFor(TIMELINES, timeline),
      fullName: fullName.trim(),
      phone: normaliseMobile(phone),
      email: email.trim(),
      contactMethod: labelFor(CONTACT_METHODS, contactMethod),
      consent: true,
      consentText: CONSENT_TEXT,
      askAboutOffers: askOffers,
      page: window.location.pathname,
      source: "dentalquotes.ie",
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
    const first = fullName.trim().split(/\s+/)[0];
    return (
      <div className="dq-quiz dq-done" aria-live="polite">
        <p className="dq-kicker">Enquiry received</p>
        <h3>Thanks{first ? `, ${first}` : ""}. We have your details.</h3>
        <p>
          Your reference is <strong>{reference}</strong>. We aim to be in touch by{" "}
          {labelFor(CONTACT_METHODS, contactMethod).toLowerCase()} within one working day to confirm a few details,
          then introduce you to <strong>one</strong> Dental Council registered clinic near you.
        </p>
        <ul>
          <li>Your details go to one clinic only, never a list of clinics.</li>
          <li>The service is free for you. There is no obligation to book.</li>
          <li>The clinic gives you its own written quote after an examination.</li>
        </ul>
        <div className="dq-guide-unlock">
          <p className="dq-kicker">Your free guide</p>
          <p>
            <strong>Download: 5 Costly Mistakes When Choosing a Dental Clinic (2027 PDF).</strong> Headline
            implant quotes that leave out the crown and scan, 20% Med 2 tax relief, paying a deposit before an itemised
            written plan, and a printable sheet for comparing three quotes.</p>
          <a className="guide-download" href={guideHref} download>
            Download the guide (PDF)
          </a>
        </div>
        <div className="dq-perk">
          <p>
            <strong>Partner clinic perks &amp; tax relief:</strong> Where our participating partner clinic offers a
            complimentary initial consultation (normally €50 to €100) or a new-patient treatment fee reduction or credit, we
            include that upfront with your introduction, plus our Med 2 checklist shows how to check if 20% Revenue tax
            relief applies to your treatment.
          </p>
          {askOffers ? (
            <p className="dq-perk-note">We will ask the clinic about any new-patient consultation offers or payment plans it has.</p>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="dq-quiz">
      <div className="dq-progress" aria-hidden="true">
        <span style={{ width: `${((step + 1) / 6) * 100}%` }} />
      </div>
      <p className="dq-step">
        Step {step + 1} of 6
        {step > 0 ? (
          <button type="button" className="dq-back" onClick={() => setStep(step - 1)}>
            ← Back
          </button>
        ) : null}
      </p>
      <h3 className="dq-title">{STEP_TITLES[step]}</h3>

      {step === 0 && choice(TREATMENTS, treatment, (value) => { setTreatment(value); setScope(""); }, "Treatment")}
      {step === 1 && choice(scopeOptions, scope, setScope, "Scope")}
      {step === 2 && (
        <div>
          <div className="dq-options dq-options--compact" role="radiogroup" aria-label="Location">
            {LOCATIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={location === option.id}
                className={location === option.id ? "dq-option is-selected" : "dq-option"}
                onClick={() => setLocation(option.id)}
              >
                <span>{option.label}</span>
              </button>
            ))}
          </div>
          <label className="dq-field">
            <span>Town, area or Eircode (optional)</span>
            <input value={area} onChange={(event) => setArea(event.target.value)} placeholder="e.g. Dundrum or D16" />
          </label>
          <button type="button" className="dq-next" disabled={!location} onClick={() => setStep(3)}>
            Continue
          </button>
        </div>
      )}
      {step === 3 && choice(BUDGETS, budget, setBudget, "Budget and payment")}
      {step === 4 && choice(TIMELINES, timeline, setTimeline, "Timeline")}
      {step === 5 && (
        <form onSubmit={submit} noValidate>
          <label className="dq-field">
            <span>Full name</span>
            <input value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" />
            {errors.fullName ? <em>{errors.fullName}</em> : null}
          </label>
          <label className="dq-field">
            <span>Irish mobile number</span>
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              inputMode="tel"
              autoComplete="tel"
              placeholder="087 123 4567"
            />
            {errors.phone ? <em>{errors.phone}</em> : null}
          </label>
          <label className="dq-field">
            <span>Email</span>
            <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" />
            {errors.email ? <em>{errors.email}</em> : null}
          </label>
          <fieldset className="dq-field dq-methods">
            <legend>Preferred contact</legend>
            {CONTACT_METHODS.map((option) => (
              <label key={option.id}>
                <input
                  type="radio"
                  name="contactMethod"
                  value={option.id}
                  checked={contactMethod === option.id}
                  onChange={() => setContactMethod(option.id)}
                />{" "}
                {option.label}
              </label>
            ))}
          </fieldset>
          <label className="dq-consent dq-offers">
            <input type="checkbox" checked={askOffers} onChange={(event) => setAskOffers(event.target.checked)} />
            <span>Ask the clinic about available new-patient consultation offers or payment plans</span>
          </label>
          <label className="dq-consent">
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
            <span>{CONSENT_TEXT}</span>
          </label>
          {errors.consent ? <em className="dq-error">{errors.consent}</em> : null}
          <button type="submit" className="dq-next" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Request a fair local quote"}
          </button>
          {status === "error" ? (
            <p className="dq-error">Something went wrong sending your enquiry. Please try again in a moment.</p>
          ) : null}
        </form>
      )}

      <p className="dq-disclosure">
        DentalQuotes.ie is an independent guide with an optional introduction service. We pass your enquiry to{" "}
        <strong>one</strong> vetted, Dental Council registered clinic in your area, never to five. It is free for
        patients. Clinics pay us a flat marketing fee, never a commission on your treatment.{" "}
        <a href={privacyHref}>Privacy &amp; disclosure</a>
      </p>
    </div>
  );
}
