import { useState } from "react";

type Kind = "yes" | "depends" | "cosmetic";
type Treatment = {
  id: string;
  quiz: string;
  label: string;
  unitLabel: (n: number) => string;
  low: number;
  high: number;
  counts: number[];
  defaultCount: number;
  med2: Kind;
  med2Text: string;
  note: string;
  guide: string;
  guideName: string;
};

const euro = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

// Typical ranges from published Irish clinic price lists (December 2026). Same figures as the price tables.
const TREATMENTS: Treatment[] = [
  { id: "bonding", quiz: "bonding", label: "Composite bonding", unitLabel: (n) => plural(n, "tooth", "teeth"), low: 175, high: 350, counts: [1, 2, 4, 6, 8, 10], defaultCount: 6, med2: "cosmetic", med2Text: "Usually treated as cosmetic, so do not count on Med 2 relief. Your dentist decides what, if anything, can be certified.", note: "Per tooth €175 to €350. Edge bonding is often a little less (€150 to €300 a tooth).", guide: "/composite-bonding/", guideName: "composite bonding" },
  { id: "implants", quiz: "implants", label: "Dental implants (with crown)", unitLabel: (n) => plural(n, "implant", "implants"), low: 3000, high: 3500, counts: [1, 2, 3], defaultCount: 1, med2: "depends", med2Text: "Depends on the case. Crowns are listed on Med 2, and implants in specific cases (after periodontal treatment with bone grafting). Ask what your dentist can certify.", note: "Per implant with abutment and crown €3,000 to €3,500. Bone graft (€500 to €1,500) or sinus lift (€800 to €2,500) extra if needed. Several implants are sometimes planned as a bridge and quoted differently.", guide: "/dental-implants/", guideName: "dental implants" },
  { id: "fullarch", quiz: "fullarch", label: "All-on-4 full arch", unitLabel: (n) => plural(n, "arch", "arches"), low: 12000, high: 18000, counts: [1, 2], defaultCount: 1, med2: "depends", med2Text: "Depends on the case. Ask your dentist what can be certified on Form Med 2.", note: "Per arch €12,000 to €18,000 for a fixed bridge on four implants. Each arch is quoted individually.", guide: "/dental-implants/#full-arch", guideName: "dental implants and All-on-4" },
  { id: "aligners", quiz: "aligners", label: "Invisalign / clear aligners", unitLabel: () => "full case", low: 2500, high: 4500, counts: [1], defaultCount: 1, med2: "yes", med2Text: "Orthodontic treatment is listed on Form Med 2, and Irish clinics certify clear aligners under it.", note: "Per case €2,500 to €4,500, depending on complexity. Some clinics price per arch (€2,500 to €3,500).", guide: "/invisalign/", guideName: "Invisalign and clear aligners" },
  { id: "veneers", quiz: "veneers", label: "Porcelain veneers", unitLabel: (n) => plural(n, "tooth", "teeth"), low: 650, high: 1200, counts: [1, 2, 4, 6, 8, 10], defaultCount: 6, med2: "yes", med2Text: "Veneers are listed on Form Med 2, so relief applies to the certified amount your insurer did not refund.", note: "Per tooth €650 to €1,200 for lab-made porcelain or E.max, over two or more visits.", guide: "/veneers/", guideName: "veneers" },
  { id: "cveneers", quiz: "veneers", label: "Composite veneers", unitLabel: (n) => plural(n, "tooth", "teeth"), low: 250, high: 420, counts: [1, 2, 4, 6, 8, 10], defaultCount: 6, med2: "depends", med2Text: "Veneers are listed on Form Med 2, but whether composite work is certified as a veneer is your dentist's call. Ask before you count on it.", note: "Per tooth €250 to €420, usually in one visit.", guide: "/veneers/", guideName: "veneers" },
];

function quotePhrase(id: string): string {
  if (id === "bonding") return "composite bonding";
  if (id === "implants") return "dental implants";
  if (id === "fullarch") return "All-on-4";
  if (id === "aligners") return "Invisalign";
  if (id === "veneers") return "porcelain veneers";
  if (id === "cveneers") return "composite veneers";
  return "this treatment";
}

const BADGE: Record<Kind, string> = { yes: "On Form Med 2", depends: "Med 2: depends on the case", cosmetic: "Usually cosmetic" };

export function PriceEstimator({ defaultTreatment }: { defaultTreatment?: string }) {
  const start = TREATMENTS.find((t) => t.id === defaultTreatment) ?? TREATMENTS[0];
  const [id, setId] = useState(start.id);
  const [count, setCount] = useState(start.defaultCount);
  const [months, setMonths] = useState(12);
  const t = TREATMENTS.find((x) => x.id === id) ?? TREATMENTS[0];
  const n = t.counts.includes(count) ? count : t.defaultCount;
  const low = t.low * n;
  const high = t.high * n;
  const onGuide = typeof window !== "undefined" && window.location.pathname === t.guide.split("#")[0];

  function pick(next: string) {
    const nt = TREATMENTS.find((x) => x.id === next) ?? TREATMENTS[0];
    setId(nt.id);
    setCount(nt.defaultCount);
  }

  function bridgeToQuote() {
    const treatment = t.quiz;
    window.dispatchEvent(new CustomEvent("dq:preset", { detail: { treatment } }));
    const target = document.getElementById("request-quote");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (target) history.replaceState(null, "", "#request-quote");
  }

  return (
    <div className="dq-est">
      <div className="dq-est-controls">
        <p className="dq-est-label" id="est-treatment">Treatment</p>
        <div className="dq-seg dq-seg--wrap" role="radiogroup" aria-labelledby="est-treatment">
          {TREATMENTS.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={x.id === id} className={x.id === id ? "is-on" : ""} onClick={() => pick(x.id)}>
              {x.label}
            </button>
          ))}
        </div>
        {t.counts.length > 1 ? (
          <>
            <p className="dq-est-label" id="est-count">How many?</p>
            <div className="dq-seg" role="radiogroup" aria-labelledby="est-count">
              {t.counts.map((c) => (
                <button key={c} type="button" role="radio" aria-checked={c === n} className={c === n ? "is-on" : ""} onClick={() => setCount(c)}>
                  {c}
                </button>
              ))}
            </div>
          </>
        ) : null}
        <p className="dq-est-label" id="est-months">Spread the cost over (illustration)</p>
        <div className="dq-seg" role="radiogroup" aria-labelledby="est-months">
          {[6, 12, 24].map((m) => (
            <button key={m} type="button" role="radio" aria-checked={m === months} className={m === months ? "is-on" : ""} onClick={() => setMonths(m)}>
              {m} months
            </button>
          ))}
        </div>
        <p className="dq-est-note">{t.note}</p>
      </div>
      <div className="dq-est-result" aria-live="polite">
        <p className="dq-est-kicker">Typical price in Ireland · {t.unitLabel(n)}</p>
        <p className="dq-est-range">
          {euro.format(low)}<span> to </span>{euro.format(high)}
        </p>
        <span className={`badge badge-${t.med2}`}>{BADGE[t.med2]}</span>
        <dl className="dq-est-rows">
          {t.med2 === "yes" ? (
            <div>
              <dt>After 20% Med 2 relief, if certified</dt>
              <dd>{euro.format(low * 0.8)} to {euro.format(high * 0.8)}</dd>
            </div>
          ) : null}
          <div>
            <dt>Illustrative monthly, over {months} months</dt>
            <dd>≈ {euro.format(low / months)} to {euro.format(high / months)}</dd>
          </div>
        </dl>
        <p className="dq-est-med2">{t.med2Text}</p>
        <div className="dq-est-links">
          {onGuide ? null : (
            <a className="dq-est-link" href={t.guide}>
              Read the full {t.guideName} guide →
            </a>
          )}
          <button type="button" className="dq-est-link dq-est-bridge" onClick={bridgeToQuote}>
            Want a written quote from one local clinic for {quotePhrase(t.id)}? →
          </button>
        </div>
        <p className="dq-est-fine">
          An estimate from typical published prices, not a quote. The monthly figure is the range divided by the months,
          before any deposit or interest; clinic payment plans vary. Relief assumes no insurer refund and is not tax advice.
        </p>
      </div>
    </div>
  );
}
