import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { CONTACT_EMAIL } from "../src/config";

const dist = "dist";
const site = "https://dentalquotes.ie";
const brand = "DentalQuotes.ie";
const updated = "January 2027";
const REVENUE_MED2 = "https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/documents/med2.pdf";
const REVENUE_HEALTH = "https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/health-and-age/health-expenses/index.aspx";
const DENTAL_COUNCIL = "https://www.dentalcouncil.ie/";

type Faq = { q: string; a: string };
type Crumb = { name: string; path: string };
type PageDef = {
  path: string; // "" for home, "composite-bonding/" etc.
  title: string;
  description: string;
  crumbs: Crumb[];
  faqs: Faq[];
  body: (p: string) => string;
};

function esc(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
function strip(html: string): string {
  return html.replace(/<[^>]+>/g, "").replaceAll("&amp;", "&").replaceAll("&nbsp;", " ");
}

const logo = `<svg viewBox="0 0 64 64" width="28" height="28" style="width:28px;height:28px;flex-shrink:0" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#163a6b"/><path d="M22 16c-6 0-9 5-8 11 1 5 3 8 4 14 1 5 2 8 5 8 3 0 3-5 5-9 1-2 3-2 4 0 2 4 2 9 5 9 3 0 4-3 5-8 1-6 3-9 4-14 1-6-2-11-8-11-4 0-6 2-8 2s-4-2-8-2z" fill="#f4f8fb"/></svg>`;

function orgJson() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${site}/#organization`,
    name: brand,
    url: `${site}/`,
    logo: `${site}/icon.svg`,
    email: CONTACT_EMAIL,
    description:
      "Independent Irish guide to private dental treatment costs, with an optional free service that introduces patients who ask to one Dental Council-registered clinic in their area.",
    areaServed: { "@type": "Country", name: "Ireland" },
  };
}
function websiteJson() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site}/#website`,
    name: brand,
    url: `${site}/`,
    inLanguage: "en-IE",
    publisher: { "@id": `${site}/#organization` },
  };
}
function breadcrumbJson(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: `${site}/${crumb.path}`,
    })),
  };
}
function faqJson(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: strip(faq.a) },
    })),
  };
}

function layout(page: PageDef, depth: number): string {
  const p = depth === 0 ? "" : "../".repeat(depth);
  const pdfFloatHref = page.body(p).includes('id="buyers-guide"') ? "#buyers-guide" : `${p}#buyers-guide`;
  const canonical = `${site}/${page.path}`;
  const blocks = [orgJson(), websiteJson(), breadcrumbJson(page.crumbs)];
  if (page.faqs.length) blocks.push(faqJson(page.faqs) as never);
  return `<!DOCTYPE html>
<html lang="en-IE">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" href="${p}icon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600&family=Public+Sans:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${p}assets/site.css">
  <meta name="theme-color" content="#163a6b">
  <meta property="og:title" content="${esc(page.title)}">
  <meta property="og:description" content="${esc(page.description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="en_IE">
  <meta property="og:site_name" content="${brand}">
  <meta property="og:image" content="${site}/og.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(page.title)}">
  <meta name="twitter:description" content="${esc(page.description)}">
  <meta name="twitter:image" content="${site}/og.jpg">
  ${blocks.map((block) => `<script type="application/ld+json">${JSON.stringify(block)}<\/script>`).join("\n  ")}
</head>
<body>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="${p || "./"}">${logo}<strong>DentalQuotes<span>.ie</span></strong><svg class="irish-flag" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 12" width="18" height="12" style="width:18px;height:12px;max-width:18px;max-height:12px;box-sizing:border-box;display:inline-block;vertical-align:middle;border-radius:2px;flex-shrink:0;margin-left:0.45em;border:1px solid rgba(15,29,44,0.16)" role="img" aria-label="Irish flag" focusable="false"><rect width="6" height="12" fill="#169B62"/><rect x="6" width="6" height="12" fill="#FFFFFF"/><rect x="12" width="6" height="12" fill="#FF883E"/></svg></a>
      <nav class="site-nav" aria-label="Main">
        <a href="${p}costs/">Price guide</a>
        <a href="${p}composite-bonding/">Composite bonding</a>
        <a href="${p}dental-implants/">Implants</a>
        <a href="${p}invisalign/">Invisalign</a>
        <a href="${p}veneers/">Veneers</a>
        <a href="${p}dublin/">Dublin</a>
        <a href="${p}cork/">Cork</a>
        <a class="nav-quiet" href="${page.path === "privacy/" || page.path === "404.html" ? (p || "./") + "#request-quote" : "#request-quote"}">Request a quote</a>
      </nav>
    </div>
  </header>
  <main>
${page.body(p)}
  </main>
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <h4>DentalQuotes.ie</h4>
          <p>An independent Irish guide to what private dental treatment costs. The guide is free to read. If you ask us to, we introduce you to one Dental Council&#8209;registered clinic in your area; clinics pay a flat marketing fee for introductions, never a commission on treatment.</p>
        </div>
        <div>
          <h4>Treatment guides</h4>
          <ul>
            <li><a href="${p}composite-bonding/">Composite bonding</a></li>
            <li><a href="${p}dental-implants/">Dental implants &amp; All-on-4</a></li>
            <li><a href="${p}invisalign/">Invisalign &amp; clear aligners</a></li>
            <li><a href="${p}veneers/">Veneers</a></li>
            <li><a href="${p}costs/">2027 price guide &amp; Med 2</a></li>
          </ul>
        </div>
        <div>
          <h4>Areas &amp; info</h4>
          <ul>
            <li><a href="${p}dublin/">Dublin</a></li>
            <li><a href="${p}cork/">Cork</a></li>
            <li><a href="${p}privacy/">Privacy &amp; disclosure</a></li>
            <li><a href="${DENTAL_COUNCIL}" rel="noopener">Dental Council of Ireland</a></li>
          </ul>
        </div>
      </div>
      <p class="footer-small photo-credits">Photographs: dental treatment room by USDA (Wikimedia Commons, public domain); dentist explaining an X-ray by <a href="https://www.flickr.com/photos/dental-photos/50723306198/" rel="noopener">Authority Dental</a> (Flickr, <a href="https://creativecommons.org/licenses/by/2.0/" rel="noopener">CC BY 2.0</a>); dentist and patient consultation photos by <a href="https://www.pexels.com/@olly/" rel="noopener">Andrea Piacquadio</a> (<a href="https://www.pexels.com/photo/3884103/" rel="noopener">Pexels</a>, <a href="https://www.pexels.com/license/" rel="noopener">Pexels License</a>). Cropped.</p>
      <p class="footer-small">General information only, not dental, medical or tax advice. Prices are typical ranges from published Irish clinic price lists (${updated}); your clinic gives you its own written quote after an examination. We do not arrange treatment abroad. © 2027 DentalQuotes.ie</p>
    </div>
  </footer>
<aside class="pdf-float" id="pdf-float" data-target="buyers-guide" data-key="dentalquotes-ie-pdf-bar-dismissed" aria-label="Free PDF guide" aria-hidden="true" inert>
    <span class="pdf-float-badge"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>FREE PDF</span>
    <p class="pdf-float-text">5 costly mistakes Irish patients make when choosing a dental clinic</p>
    <a class="pdf-float-cta" href="${pdfFloatHref}">Get the free PDF</a>
    <button type="button" class="pdf-float-close" aria-label="Dismiss banner"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  </aside>
  <script>
  (function () {
    var bar = document.getElementById("pdf-float");
    if (!bar) return;
    var key = bar.getAttribute("data-key");
    var dismissed = false;
    try { dismissed = sessionStorage.getItem(key) === "1"; } catch (e) {}
    var target = document.getElementById(bar.getAttribute("data-target"));
    var cardInView = false;
    function update() {
      var show = !dismissed && window.scrollY >= 420 && !cardInView;
      bar.classList.toggle("is-visible", show);
      bar.setAttribute("aria-hidden", show ? "false" : "true");
      if (show) bar.removeAttribute("inert"); else bar.setAttribute("inert", "");
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    if (target && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        cardInView = entries[entries.length - 1].isIntersecting;
        update();
      }, { threshold: 0 }).observe(target);
    }
    bar.querySelector(".pdf-float-close").addEventListener("click", function () {
      dismissed = true;
      try { sessionStorage.setItem(key, "1"); } catch (e) {}
      update();
    });
    bar.querySelector(".pdf-float-cta").addEventListener("click", function (event) {
      if (!target) return;
      event.preventDefault();
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      if (history.replaceState) history.replaceState(null, "", "#" + target.id);
      var input = target.querySelector('input[type="email"]');
      if (input && !input.value) {
        var focusIt = function () { try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); } };
        if (reduce) focusIt(); else window.setTimeout(focusIt, 700);
      }
    });
    update();
  })();
  </script>
  <script type="module" src="${p}assets/app.js"><\/script>
</body>
</html>
`;
}

function crumbs(p: string, items: Crumb[]): string {
  return `<nav class="breadcrumbs" aria-label="Breadcrumb">${items
    .map((c, i) => (i === items.length - 1 ? esc(c.name) : `<a href="${p}${c.path}">${esc(c.name)}</a>`))
    .join(" › ")}</nav>`;
}

function quiz(p: string, opts: { treatment?: string; location?: string; where?: string } = {}): string {
  return `<section class="section section-quote" id="request-quote">
  <div class="wrap quote-grid">
    <div class="quote-intro">
      <p class="eyebrow">Local clinic introduction</p>
      <h2>Want a fair price for your dental treatment without getting overcharged?</h2>
      <p class="quote-lead">We help you get the best local price without sacrificing quality. We work with a network of vetted, Dental Council registered Irish clinics with clear, upfront pricing. Fill in your details below and we will put you in touch with one reputable clinic in your county for an itemised written quote.</p>
      <ul class="value-list">
        <li><strong>Reputable, Dental Council registered clinics.</strong> Vetted Irish practices only.</li>
        <li><strong>Upfront, itemised written quotes.</strong> Know the real total cost, including Form Med 2 tax relief where eligible, before sitting in the chair, with no surprise add-ons.</li>
        <li><strong>One local match, zero spam.</strong> Introduced to one suitable clinic in your area, never passed to a call centre.</li>
      </ul>
      <div class="quote-perk">
        <p><strong>Included when you complete the questionnaire:</strong> instant access to <a href="${p}guides/irish-dental-buyers-guide-2026.pdf">5 Costly Mistakes Irish Patients Make When Choosing a Dental Clinic (2027 PDF)</a>.</p>
        <p><strong>Partner clinic perks &amp; tax relief:</strong> Where our participating partner clinic offers a complimentary initial consultation (normally €50 to €100) or a new-patient treatment fee reduction or credit, we include that upfront with your introduction, plus our Med 2 checklist shows how to check if 20% Revenue tax relief applies to your treatment. Offers vary by clinic and are confirmed by the clinic.</p>
      </div>
      <h3>How the introduction works</h3>
      ${howMatching}
      <p class="quote-small">Clinics pay us a flat marketing fee for introductions, which keeps this guide free. Your details go only to the one clinic, and only with your consent. <a href="${p}privacy/">Privacy &amp; disclosure</a></p>
    </div>
    <div class="quiz-card" id="quiz">
      <p class="quiz-head">Request a written quote</p>
      <div data-dq-quiz data-treatment="${opts.treatment ?? ""}" data-location="${opts.location ?? ""}" data-privacy="${p}privacy/">
        <noscript><p class="quiz-fallback">This form needs JavaScript. You can also contact any clinic directly.</p></noscript>
      </div>
    </div>
  </div>
</section>`;
}

function table(head: string[], rows: string[][], note?: string): string {
  return `<div class="table-wrap"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<td><strong>${c}</strong></td>` : `<td>${c}</td>`)).join("")}</tr>`)
    .join("")}</tbody></table></div>${note ? `<p class="table-note">${note}</p>` : ""}`;
}

function faqSection(faqs: Faq[], title = "Questions people ask"): string {
  return `<section class="section" id="faq"><div class="wrap narrow faq"><h2>${title}</h2>${faqs
    .map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`)
    .join("")}</div></section>`;
}


function sources(extra = ""): string {
  return `<section class="section"><div class="wrap narrow sources"><h2 style="font-size:1.2rem">Sources and how we price</h2><p>Price ranges are compiled from the published price pages of private dental clinics in Dublin and Cork, checked in ${updated}. They are typical ranges, not quotes. Tax relief information is from Revenue's <a href="${REVENUE_MED2}" rel="noopener">Form Med 2</a> and <a href="${REVENUE_HEALTH}" rel="noopener">health expenses guidance</a>. You can check any dentist on the <a href="${DENTAL_COUNCIL}" rel="noopener">Dental Council of Ireland</a> register. ${extra}</p></div></section>`;
}

const howMatching = `<ol class="quiet-steps">
  <li><strong>You share a few details.</strong> Treatment, what you want to fix, roughly where you are, and your timing. About a minute.</li>
  <li><strong>We read it.</strong> We may contact you once to confirm the details before anything is shared.</li>
  <li><strong>One clinic, not five.</strong> Your enquiry goes to a single Dental Council&#8209;registered clinic covering your area.</li>
  <li><strong>The clinic examines you and gives a written quote.</strong> Whether you book is entirely your decision.</li>
</ol>`;

function med2Box(p: string, focus: string): string {
  return `<div class="callout" id="med2">
  <h3>Revenue Med 2: 20% tax relief on non-routine dental treatment</h3>
  <p>Revenue gives income tax relief at the standard rate of 20% on qualifying non-routine dental treatment, even if you pay tax at 40%. Your dentist completes and signs <a href="${REVENUE_MED2}" rel="noopener">Form Med 2</a>, and you claim through PAYE Services in myAccount (or the health expenses section of your tax return if you are self-assessed). Relief applies only to the part your health insurer did not refund, and you can claim for up to four years after the end of the tax year.</p>
  <p>${focus}</p>
  <p><a href="${p}costs/#calculator">Work out your relief with the Med 2 calculator</a> · <a href="${REVENUE_HEALTH}" rel="noopener">Revenue: health expenses</a></p>
</div>`;
}

const MED2_LIST = "Form Med 2 lists crowns, veneers and etched fillings, tip replacing, post and core build-ups, inlays, root canal treatment, periodontal (gum) treatment, orthodontic treatment, surgical extraction of impacted wisdom teeth, and bridgework. Extractions, scaling, ordinary fillings and dentures are excluded by law.";


const check = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;




function priceStat(o: { figure: string; unit: string; detail: string; med2: string; kind: "yes" | "depends" | "cosmetic" }): string {
  return `<div class="price-stat">
  <div class="price-main"><span class="price-figure">${o.figure}</span><span class="price-unit">${o.unit}</span></div>
  <p class="price-detail">${o.detail}</p>
  <div class="price-meta"><span class="badge badge-${o.kind}">${o.med2}</span><span class="checked">Published Irish clinic prices · checked ${updated}</span></div>
</div>`;
}

function estimator(treatment: string, heading = "Estimate your cost", intro = "Pick a treatment and how many teeth. You get the typical Irish price range, what Med 2 relief could take off, and an illustrative monthly figure."): string {
  return `<section class="section section-estimator" id="estimate">
  <div class="wrap">
    <p class="eyebrow">Interactive estimator</p>
    <h2>${heading}</h2>
    <p class="lede">${intro}</p>
    <div data-dq-estimator data-treatment="${treatment}"><noscript><p>The estimator needs JavaScript. See the price tables on this page instead.</p></noscript></div>
  </div>
</section>`;
}

const askList = `<ul class="checklist">
  <li>Is the consultation free, or is the fee taken off the treatment if I go ahead?</li>
  <li>For implants: does the price include the abutment and crown, or is it the placement only?</li>
  <li>Are scans, X-rays and any bone graft or sinus lift included in the written quote?</li>
  <li>For aligners: how many refinement rounds and which retainers are included?</li>
  <li>Who will carry out my treatment, and are they on the Dental Council register (and the specialist register, where relevant)?</li>
  <li>What reviews and aftercare are included, and what would a repair or replacement cost?</li>
  <li>Will you complete and sign Form Med 2 for the parts of my treatment that qualify?</li>
  <li>Is there an interest-free payment plan, and what deposit does it need?</li>
</ul>`;


const GUIDE_PDF_PATH = "guides/irish-dental-buyers-guide-2026.pdf";

function guideCard(p: string, source: string, treatment = ""): string {
  return `<section class="section guide-section" id="buyers-guide">
  <div class="wrap">
    <div class="guide-card-block">
      <div class="guide-card-copy">
        <p class="eyebrow">Free 2027 Patient Checklist (PDF)</p>
        <h2>5 costly mistakes Irish patients make when choosing a dental clinic</h2>
        <p>A free 5-page checklist, <em>And how to avoid overpaying in 2027</em>, covering dental implants, composite bonding, Invisalign and veneers. Inside:</p>
        <ul class="guide-teasers">
          <li>Headline implant quotes that leave out the crown and the CBCT scan</li>
          <li>Leaving 20% Revenue Med 2 tax relief unclaimed, or assuming cosmetic work qualifies</li>
          <li>Paying a deposit without an itemised written plan, plus a printable 3-clinic quote worksheet</li>
        </ul>
        <div data-dq-guide data-base="${p}" data-source="${source}" data-treatment="${treatment}">
          <noscript><p><a href="${p}${GUIDE_PDF_PATH}">Download: 5 Costly Mistakes When Choosing a Dental Clinic (2027 PDF)</a></p></noscript>
        </div>
        <p class="guide-small">Free. We ask for an email only so we know the guide was requested; guide requests are not passed to clinics.</p>
      </div>
      <figure class="guide-card-visual pdf-preview">
        <div class="pdf-stack">
          <img class="pdf-page pdf-page-2" src="${p}images/dental-guide-page-2.webp" alt="Page 2 of the guide, covering mistakes 1 to 3 on implant prices, Med 2 tax relief and materials" width="560" height="792">
          <img class="pdf-page pdf-page-1" src="${p}images/dental-guide-page-1.webp" alt="Page 1 of the 5 Costly Mistakes Irish Patients Make When Choosing a Dental Clinic guide" width="560" height="792">
        </div>
        <figcaption>Preview of the 5-page 2027 Irish guide you unlock instantly</figcaption>
      </figure>
    </div>
  </div>
</section>`;
}

const extIcon = `<svg class="src-ext" viewBox="0 0 16 16" width="12" height="12" style="width:12px;height:12px;flex-shrink:0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6.5 3.5H3.5v9h9v-3"/><path d="M9.5 3.5h3v3"/><path d="M12.5 3.5L7.5 8.5"/></svg>`;

function whatHappensNext(): string {
  const steps: [string, string][] = [
    ["We review your request within 24 hours", "We check your treatment and which local practices provide it."],
    ["We match one Dental Council registered clinic", "We confirm one reputable local clinic has availability for you."],
    ["You get one written quote", "That clinic contacts you with clear pricing. No call centres, no pressure."],
  ];
  return `<div class="happen" id="what-happens-next">
      <p class="eyebrow">What happens after you submit</p>
      <h3>From your details to one written quote, in three steps</h3>
      <ol class="happen-steps">
        ${steps.map(([t, d], i) => `<li class="happen-step"><span class="happen-num" aria-hidden="true">${i + 1}</span><div><strong>Step ${i + 1}: ${t}</strong><p>${d}</p></div></li>`).join("\n        ")}
      </ol>
    </div>`;
}

function officialSources(): string {
  const links: [string, string][] = [
    ["https://www.dentalcouncil.ie/about-us/dental-registers", "Dental Council of Ireland Register: check a dentist"],
    ["https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/documents/med2.pdf", "Revenue: Form Med 2 for dental expenses (PDF)"],
    ["https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/health-and-age/health-expenses/index.aspx", "Revenue: tax relief on health expenses"],
    ["https://www.citizensinformation.ie/en/money-and-tax/tax/income-tax-credits-and-reliefs/taxation-and-medical-expenses/", "Citizens Information: tax relief on medical and dental expenses"],
    ["https://dentist.ie/find-a-dentist/", "Irish Dental Association: find a dentist"],
    ["https://www2.hse.ie/services/primary-care-centres/wicklow-town-primary-care/departments-services/dental-services-medical-card-holders/", "HSE: public dental services"],
  ];
  return `<div class="sources-strip" id="official-sources">
      <div class="sources-head">
        <p class="eyebrow">Primary sources</p>
        <h3>Verified against official Irish sources</h3>
        <p>Check any dentist, and the Med 2 tax relief rules, yourself. Each link opens in a new tab.</p>
      </div>
      <ul class="source-pills">
        ${links.map(([href, label]) => `<li><a href="${href}" target="_blank" rel="noopener noreferrer">${label}${extIcon}</a></li>`).join("\n        ")}
      </ul>
    </div>`;
}

function coveragePanel(p: string): string {
  const roles: [string, string, string][] = [
    ["1", "Implantology &amp; Restorative Dentists", "Single implants, implant bridges, crowns and full arch work, with itemised plans that separate the fixture, abutment and crown."],
    ["2", "Cosmetic &amp; Composite Bonding Clinics", "Composite bonding, porcelain veneers and smile makeovers, with written quotes that set out materials and upkeep."],
    ["3", "Specialist Orthodontic &amp; Clear Aligner Practices", "Invisalign and other clear aligner treatment, including refinement rounds and retainers in the written plan."],
  ];
  const link = (c: string) => (c === "Dublin" ? `<a href="${p}dublin/">Dublin</a>` : c === "Cork" ? `<a href="${p}cork/">Cork</a>` : `<span>${c}</span>`);
  const regions: [string, string[]][] = [
    ["West &amp; Northwest", ["Donegal", "Mayo", "Galway", "Sligo", "Leitrim", "Roscommon", "Clare"]],
    ["East &amp; Midlands", ["Dublin", "Wicklow", "Kildare", "Meath", "Louth", "Wexford", "Carlow", "Kilkenny", "Laois", "Offaly", "Westmeath", "Longford", "Cavan", "Monaghan"]],
    ["South &amp; Southwest", ["Cork", "Kerry", "Limerick", "Waterford", "Tipperary"]],
  ];
  return `<div class="coverage" id="who-we-match">
      <p class="eyebrow">Coverage</p>
      <h3>Who we match across Ireland</h3>
      <p class="coverage-intro">Depending on the treatment you are pricing, we reach out to one of three kinds of private practice, in every county in the Republic.</p>
      <ol class="role-grid">
        ${roles.map(([n, t, d]) => `<li class="role-card"><span class="role-num" aria-hidden="true">${n}</span><strong>${t}</strong><p>${d}</p></li>`).join("\n        ")}
      </ol>
      <div class="region-grid">
        ${regions.map(([name, list]) => `<div class="region"><p class="region-name">${name}</p><ul class="county-pills">${list.map((c) => `<li>${link(c)}</li>`).join("")}</ul></div>`).join("\n        ")}
      </div>
      <p class="coverage-note">Clinics are matched by county and treatment. Every clinic we introduce is checked against the Dental Council of Ireland register.</p>
    </div>`;
}

// ---------- PAGES ----------
const homeFaqs: Faq[] = [
  { q: "How much does private dental treatment cost in Ireland?", a: "Typical 2027 ranges from Irish clinics that publish prices: composite bonding €175 to €350 per tooth, a single dental implant with crown €3,000 to €3,500, a fixed full arch (All-on-4) €12,000 to €18,000 per arch, Invisalign or clear aligners €2,500 to €4,500 per case, and porcelain veneers €650 to €1,200 per tooth. Always check what a quote includes." },
  { q: "Can I claim tax back on dental treatment?", a: "Often, yes. Revenue gives 20% income tax relief on non-routine dental treatment listed on Form Med 2, such as crowns, veneers, orthodontic treatment (including clear aligners) and bridgework. Your dentist signs the Med 2 and you claim through myAccount. Routine work such as fillings, scaling, extractions and dentures does not qualify." },
  { q: "Why is one clinic's implant price so much lower than another's?", a: "Usually because the quotes cover different things. A 'from €1,800' implant price is often the implant placement only, while an itemised all-in price of €3,000 to €3,500 includes the abutment and crown. Scans, bone grafting or a sinus lift can be extra. Ask for an itemised written quote." },
  { q: "Is DentalQuotes.ie a dental clinic?", a: "No. It is an independent guide to private dental costs. We do not examine patients or provide treatment. If you ask us to, we introduce you to one Dental Council-registered clinic in your area, and that clinic examines you and gives you its own written quote." },
  { q: "How is the guide paid for?", a: "Partner clinics pay us a flat marketing fee when we introduce a patient who asked to be introduced. We never take a percentage or commission on your treatment, so the price you pay is the clinic's normal price. Reading the guide costs nothing and you never have to use the introduction service." },
  { q: "Do you arrange treatment abroad?", a: "No. We only cover clinics in Ireland that are registered with the Dental Council of Ireland, so aftercare is local if you need it." },
];

type Guide = { href: string; name: string; price: string; unit: string; lasts: string; good: string; watch: string; summary: string };
const GUIDES: Guide[] = [
  { href: "composite-bonding/", name: "Composite bonding", price: "€175 to €350", unit: "per tooth", lasts: "Around 5 to 8 years with care", good: "Usually one visit, with little or no drilling of the natural tooth", watch: "Composite can chip and stain, and it does not whiten", summary: "Tooth-coloured resin shaped onto chipped, gapped or uneven front teeth." },
  { href: "dental-implants/", name: "Dental implants", price: "€3,000 to €3,500", unit: "single implant with crown", lasts: "The implant can last many years; crowns may need replacing over time", good: "Replaces a missing tooth without grinding down the teeth either side", watch: "'From €1,800' prices are often placement only; grafting adds cost and months", summary: "A titanium post, abutment and crown replacing a missing tooth, or four implants carrying a full arch." },
  { href: "invisalign/", name: "Invisalign &amp; clear aligners", price: "€2,500 to €4,500", unit: "per case", lasts: "Results depend on wearing retainers long-term", good: "Listed on Form Med 2 as orthodontic treatment, so 20% relief usually applies", watch: "Check how many refinements and which retainers the price includes", summary: "Removable clear trays that move teeth gradually, usually over several months." },
  { href: "veneers/", name: "Veneers", price: "€650 to €1,200", unit: "porcelain, per tooth", lasts: "Porcelain usually outlasts composite", good: "Durable, stain-resistant colour and shape; veneers are listed on Med 2", watch: "Porcelain usually means removing some enamel, so it is not easily reversed", summary: "Thin porcelain or composite facings bonded over the front of teeth. Composite veneers €250 to €420 a tooth." },
];
function guideCards(p: string): string {
  return `<div class="guides">${GUIDES.map((g) => `<article class="guide">
  <p class="guide-price">${g.price} <small>${g.unit}</small></p>
  <h3><a href="${p}${g.href}">${g.name}</a></h3>
  <p class="guide-summary">${g.summary}</p>
  <dl class="guide-facts">
    <div><dt>How long it lasts</dt><dd>${g.lasts}</dd></div>
    <div><dt>In its favour</dt><dd>${g.good}</dd></div>
    <div><dt>Worth knowing</dt><dd>${g.watch}</dd></div>
  </dl>
  <a class="guide-link" href="${p}${g.href}">Read the full guide →</a>
</article>`).join("")}</div>`;
}

const home: PageDef = {
  path: "",
  title: "Private Dental Costs Ireland 2027: Implants, Bonding, Invisalign, Veneers | DentalQuotes.ie",
  description:
    "Independent 2027 guide to what composite bonding, dental implants, Invisalign and veneers cost in Ireland, what quotes include, hidden extras, and how Revenue Med 2 tax relief works.",
  crumbs: [{ name: "Home", path: "" }],
  faqs: homeFaqs,
  body: (p) => `
<section class="hero hero--home">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">Independent Irish dental price guide · Updated ${updated}</p>
      <h1>What private dental treatment actually costs in Ireland, and how to get a fair price</h1>
      <p class="lede">Clear 2027 price ranges from Irish clinics that publish their prices, for composite bonding, dental implants, Invisalign and veneers. We set out what a quote usually includes and the extras that often are not (scans, retainers, crowns, bone grafts), how Revenue's Form Med 2 20% tax relief actually works, and plain-English guides to comparing clinics. If you would like a written quote, we help you get the best local price without sacrificing clinical quality: the same Dental Council registered standards, without overpaying by hundreds or thousands of euro for postcode overheads or surprise add-ons.</p>
      <nav class="jump" aria-label="On this page">
        <a href="#estimate">Estimate your cost</a>
        <a href="#request-quote">Get a local clinic quote</a>
        <a href="#buyers-guide">Free 5-mistakes PDF</a>
        <a href="#price-table">Jump to 2027 price table</a>
      </nav>
      <p class="hero-note">Written for patients. No sign-up needed to read anything on this site.</p>
    </div>
    <figure class="hero-figure">
      <img src="${p}images/consultation-room.jpg" alt="A bright, modern dental treatment room with a blue dental chair" width="1600" height="900" fetchpriority="high">
      <figcaption>Prices are compiled from Irish clinics' own published price lists and checked in ${updated}. Your clinic's written quote after an examination is what counts.</figcaption>
    </figure>
  </div>
</section>
${estimator("bonding", "Estimate your cost", "Pick a treatment and how many teeth. You get the typical Irish price range, what Med 2 relief could take off where it applies, and an illustrative monthly figure. Nothing you enter here is sent anywhere.")}
<section class="section convert" id="next-step">
  <div class="wrap">
    <div class="section-head convert-head convert-head--photo">
      <div class="convert-head-copy">
        <p class="eyebrow">Next step</p>
        <h2>Two clear ways to get a fair local price</h2>
        <p class="lede">Vague treatment plans hide extras like scans, crowns and retainers. An itemised written quote shows the real total before you commit.</p>
      </div>
      <figure class="convert-photo">
        <picture><source srcset="${p}images/dentist-patient-consultation.webp" type="image/webp"><img src="${p}images/dentist-patient-consultation.jpg" alt="A dentist talking with a smiling patient seated in the dental chair during a consultation" width="1400" height="1005" loading="lazy"></picture>
        <figcaption>A good consultation is a conversation: ask what the written quote includes before you commit.</figcaption>
      </figure>
    </div>
    <div class="vetting" id="vetting-standards">
      <p class="eyebrow">Who we work with</p>
      <h3>Who we put you in touch with: our clinic vetting standards</h3>
      <div class="vetting-top">
        <p class="vetting-intro">We only reach out to Irish private practices that meet these standards.</p>
        <figure class="vetting-photo">
          <picture><source srcset="${p}images/dentist-tablet-consultation.webp" type="image/webp"><img src="${p}images/dentist-tablet-consultation.jpg" alt="A dentist showing a patient her treatment details on a tablet while the patient looks on" width="1400" height="934" loading="lazy"></picture>
          <figcaption>Your treatment plan, explained clearly and in writing.</figcaption>
        </figure>
      </div>
      <ul class="vetting-grid" style="list-style:none;padding-left:0">
        <li class="vetting-badge">
          <span class="vetting-icon"><svg viewBox="0 0 24 24" width="20" height="20" style="width:20px;height:20px;flex-shrink:0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3l7 3v5.5c0 4.3-2.9 7.6-7 9.5-4.1-1.9-7-5.2-7-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/></svg></span>
          <div><strong>Dental Council of Ireland Register</strong><p>Every dentist is checked against the official Dental Council register.</p></div>
        </li>
        <li class="vetting-badge">
          <span class="vetting-icon"><svg viewBox="0 0 24 24" width="20" height="20" style="width:20px;height:20px;flex-shrink:0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 3h12v18l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3L6 21z"/><path d="M9 8h6M9 11.5h6M9 15h3.5"/></svg></span>
          <div><strong>Revenue Form Med 2 Receipts</strong><p>Clinics that issue signed Med 2 receipts for 20% tax relief.</p></div>
        </li>
        <li class="vetting-badge">
          <span class="vetting-icon"><svg viewBox="0 0 24 24" width="20" height="20" style="width:20px;height:20px;flex-shrink:0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 21V6l8-3 8 3v15"/><path d="M3 21h18"/><path d="M12 9v6M9 12h6"/></svg></span>
          <div><strong>Established Irish Private Clinics</strong><p>Established local Irish practices, never overseas brokers.</p></div>
        </li>
        <li class="vetting-badge">
          <span class="vetting-icon"><svg viewBox="0 0 24 24" width="20" height="20" style="width:20px;height:20px;flex-shrink:0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="5" y="4" width="14" height="17" rx="1.5"/><path d="M9 4.5V3h6v1.5"/><path d="M8.5 10l1.2 1.2 2-2.2M13.5 10.2H16M8.5 15l1.2 1.2 2-2.2M13.5 15.2H16"/></svg></span>
          <div><strong>Itemised Written Quotes Upfront</strong><p>Consultation, lab and treatment fees set out in writing first.</p></div>
        </li>
      </ul>
      <p class="vetting-note">Independent Irish dental pricing guide and clinic matching service. Not affiliated with the Dental Council of Ireland or Revenue.</p>
    </div>
    ${officialSources()}
    <div class="fit-row" id="who-this-is-for">
      <div class="fit-card trust-card--note">
        <h3>Why timing matters</h3>
        <p>Popular private clinics often have 3 to 6 week consultation waitlists, so start early.</p>
      </div>
      <div class="fit-card fit-yes">
        <h3>Who this is for</h3>
        <p>Irish patients planning implants, bonding, veneers, aligners or crowns who want one clear written quote.</p>
      </div>
      <div class="fit-card fit-no">
        <h3>Who this is not for</h3>
        <p>Same-day dental emergencies (phone your own dentist), or overseas dental tourism packages.</p>
      </div>
    </div>
    <div class="compare" id="why-not-one-clinic">
      <p class="eyebrow">The DentalQuotes.ie advantage</p>
      <h2>Why not just ring one clinic directly?</h2>
      <p class="compare-intro">For the same implant, crown or bonding, clinics in one county can quote €800 to €2,500 apart.</p>
      <div class="compare-grid">
        <div class="compare-col compare-col--direct">
          <h3>Going straight to one clinic</h3>
          <ul>
            <li>You see one price list, with no benchmark for a fair local rate.</li>
            <li>Written plans often mean paying €60 to €120 per consultation.</li>
            <li>Scans, abutments or retainers are often added only after you sit down.</li>
            <li>You must ask each clinic yourself about payment plans and Med 2 relief.</li>
          </ul>
        </div>
        <div class="compare-col compare-col--us">
          <h3>Using DentalQuotes.ie <span class="compare-free">(free)</span></h3>
          <ul>
            <li><strong>Best local price, same quality:</strong> Only vetted Irish clinics, never cut-price shortcuts.</li>
            <li><strong>Benchmarked upfront:</strong> Clinics know you are comparing 2027 Irish market prices.</li>
            <li><strong>Fewer wasted fees:</strong> We flag free consultations, payment plans and Med 2 receipts before you book.</li>
            <li><strong>One local match:</strong> Your details go to a single clinic, never a call centre.</li>
          </ul>
        </div>
      </div>
    </div>
    ${whatHappensNext()}
  </div>
</section>
${quiz(p)}
${guideCard(p, "/")}
<section class="section coverage-section" id="coverage">
  <div class="wrap">
    ${coveragePanel(p)}
  </div>
</section>
<section class="section" id="price-table">
  <div class="wrap">
    <p class="eyebrow">2027 price table</p>
    <h2>Private dental prices in Ireland, 2027</h2>
    <p class="lede">Typical ranges from Irish clinics that publish their prices. There is no VAT on dental treatment. The biggest differences between quotes usually come from what is, and is not, included.</p>
    ${table(
      ["Treatment", "Typical 2027 price", "Usually included", "Common extras to watch for", "Revenue Med 2"],
      [
        [`<a href="${p}composite-bonding/">Composite bonding</a>`, "€175 to €350 per tooth<br>€1,050 to €2,100 for six front teeth", "Shade matching, building up and shaping the composite, polishing.", "Consultation (often €50 to €65, free at some clinics); whitening first if you want a brighter shade (about €295 to €390).", "Usually treated as cosmetic. Do not assume relief; ask your dentist."],
        [`<a href="${p}dental-implants/">Single dental implant</a>`, "€3,000 to €3,500 with crown", "Implant, abutment and crown, when the quote is itemised all-in.", "3D scan; bone graft (€500 to €1,500); sinus lift (€800 to €2,500). 'From €1,800' is often placement only.", "Depends on the case. Crowns are listed; implants only in specific cases."],
        [`<a href="${p}dental-implants/#full-arch">Full arch (All-on-4)</a>`, "€12,000 to €18,000 per arch", "Four implants carrying a fixed bridge of teeth, planning and scans.", "Extractions, a temporary bridge, grafting. Each arch is quoted separately.", "Depends on the case. Ask what can be certified."],
        [`<a href="${p}invisalign/">Invisalign / clear aligners</a>`, "€2,500 to €4,500 per case", "Aligners and progress reviews.", "Refinement rounds, retainers, whitening add-ons. Some clinics price per arch (€2,500 to €3,500).", "Yes. Orthodontic treatment is listed on Form Med 2."],
        [`<a href="${p}veneers/">Porcelain &amp; composite veneers</a>`, "Porcelain €650 to €1,200 per tooth<br>Composite €250 to €420 per tooth", "Preparation, lab-made porcelain or E.max (two or more visits) or chairside composite.", "Temporary veneers, trial smile, whitening of other teeth first.", "Veneers are listed on Form Med 2."],
      ],
      `Full breakdown, payment options and the Med 2 calculator in the <a href="${p}costs/">2027 Ireland price guide</a>. Prices checked ${updated}.`,
    )}
  </div>
</section>
<section class="section" id="guides">
  <div class="wrap">
    <p class="eyebrow">Plain-English treatment guides</p>
    <h2>The four treatments people ask about most</h2>
    <p class="lede">What each one is, what it typically costs, how long it lasts, and the honest trade-offs. Each guide goes deeper on prices, timelines and Med 2.</p>
    ${guideCards(p)}
    <p class="guides-more">Also in this guide: <a href="${p}costs/">full 2027 price guide</a> · <a href="${p}dublin/">Dublin prices</a> · <a href="${p}cork/">Cork prices</a></p>
  </div>
</section>
<section class="section section-alt" id="reading-a-quote">
  <div class="wrap">
    <p class="eyebrow">Before you book</p>
    <h2>How to read a dental quote</h2>
    <div class="two-col two-col--top">
      <div class="prose">
        <h3>All-in vs fixture-only implant quotes</h3>
        <p>An implant is three parts: the implant itself (the post in the bone), the abutment that connects to it, and the crown you see. Some clinics advertise a price "from €1,800" for placing the implant alone. Itemised all-in prices for all three are typically €3,000 to €3,500. Compare like with like.</p>
        <h3>Why consultation fees vary</h3>
        <p>Some clinics offer a free first consultation; others charge €50 to €150, often because it includes X-rays or a 3D scan. Many take the fee off the treatment if you go ahead. Ask before you book.</p>
        <h3>The extras that change the total</h3>
        <p>Scans, bone grafts and sinus lifts for implants; refinements and retainers for aligners; temporary veneers and trial smiles for veneers. A good written quote lists each of these, or says plainly that it is included.</p>
      </div>
      <figure class="figure figure--native"><picture><source srcset="${p}images/treatment-plan-review.webp" type="image/webp"><img src="${p}images/treatment-plan-review.jpg" alt="A dentist talking a smiling patient through a printed treatment plan" width="726" height="422" loading="lazy"></picture><figcaption>Ask for an itemised written treatment plan before you commit, and take your time reading it.</figcaption></figure>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap narrow">${med2Box(p, MED2_LIST)}</div>
</section>
<section class="section" id="questions-to-ask">
  <div class="wrap two-col two-col--top">
    <div>
      <p class="eyebrow">Practical checklist</p>
      <h2>8 questions to ask any Irish clinic</h2>
      <p class="lede">Worth asking at the consultation, or by email before it, so the quotes you compare cover the same things.</p>
      ${askList}
      <p class="table-note">You can check any dentist on the <a href="${DENTAL_COUNCIL}" rel="noopener">Dental Council of Ireland</a> register.</p>
    </div>
    <figure class="figure figure--native figure--consult"><picture><source srcset="${p}images/consultation-check.webp" type="image/webp"><img src="${p}images/consultation-check.jpg" alt="A dentist examining a smiling patient in the dental chair during a consultation" width="547" height="365" loading="lazy"></picture><figcaption>A consultation is the right time to ask what the written quote includes.</figcaption></figure>
  </div>
</section>
<section class="section section-alt">
  <div class="wrap narrow prose">
    <p class="eyebrow">About this guide</p>
    <h2>Independent, and honest about how it is funded</h2>
    <p>DentalQuotes.ie is a new, independent Irish guide. We are not a clinic and we do not provide treatment. Prices come from clinics' own published price lists, and we say where figures are typical ranges rather than quotes.</p>
    <p>The guide is paid for by an optional introduction service: if you ask, we pass your enquiry to one Dental Council&#8209;registered clinic in your area, and that clinic pays us a flat marketing fee. We never take a commission on treatment. We will not publish testimonials or ratings until real patients give them.</p>
  </div>
</section>
${faqSection(homeFaqs)}
<section class="section final-cta" id="final-cta">
  <div class="wrap final-cta-inner">
    <p class="eyebrow">Before you go</p>
    <h2>Get a clear written quote, or the free checklist</h2>
    <p>If you want one reputable local clinic, start the short questionnaire. If you are still comparing, the 5-mistakes PDF is free and unlocks with your email.</p>
    <p class="final-cta-links">
      <a class="button" href="#request-quote">Get matched with one local clinic</a>
      <a class="button secondary" href="#buyers-guide">Get the free 5-mistakes PDF</a>
    </p>
  </div>
</section>
${sources()}
`,
};

const bondingFaqs: Faq[] = [
  { q: "How much does composite bonding cost in Ireland?", a: "Typically €175 to €350 per tooth for full bonding, and €150 to €300 per tooth for edge bonding. Six upper front teeth usually come to about €1,050 to €2,100. A consultation is often €50 to €65, and free at some clinics." },
  { q: "How long does composite bonding last?", a: "Usually around five to eight years, sometimes longer with good care. Composite can chip and stain over time, and edges may need polishing or repair. Porcelain veneers generally last longer." },
  { q: "Is composite bonding cheaper than veneers?", a: "Yes. Composite costs roughly a quarter to a third of porcelain per tooth (€175 to €350 against €650 to €1,200), is usually done in one visit, and normally needs little or no drilling of the natural tooth." },
  { q: "Can I get tax relief on composite bonding?", a: "Composite bonding is usually treated as cosmetic. Revenue's Form Med 2 lists veneers and etched fillings but excludes ordinary fillings, so whether any part of your treatment can be certified is a decision for your dentist. Do not assume relief." },
  { q: "Does composite bonding damage your teeth?", a: "Bonding is usually additive: composite is built onto the tooth surface, with little or no enamel removed. Your dentist will explain what preparation, if any, your case needs." },
  { q: "Can bonded teeth be whitened?", a: "Composite does not whiten. If you want brighter teeth, whitening is normally done first and the composite is then matched to the new shade. A dentist's take-home whitening kit is typically about €295 to €390." },
];
const bonding: PageDef = {
  path: "composite-bonding/",
  title: "Composite Bonding Ireland: Cost Per Tooth 2027 (€175 to €350) | DentalQuotes.ie",
  description:
    "Composite bonding in Ireland costs about €175 to €350 per tooth in 2027. See full-smile prices, what is included, bonding vs veneers, how long it lasts, and what to ask before you book.",
  crumbs: [{ name: "Home", path: "" }, { name: "Composite bonding", path: "composite-bonding/" }],
  faqs: bondingFaqs,
  body: (p) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      ${crumbs(p, bonding.crumbs)}
      <p class="eyebrow">Composite bonding Ireland · 2027 guide</p>
      <h1>Composite bonding in Ireland: what it costs and what you get</h1>
      <p class="lede">Composite bonding typically costs <strong>€175 to €350 per tooth</strong> in Ireland. Most smile makeovers cover four to six upper front teeth, so a full result usually lands between <strong>€1,050 and €2,100</strong>.</p>
      <nav class="jump" aria-label="On this page"><a href="#estimate">Estimate your cost</a><a href="#faq">Common questions</a></nav>
    </div>
    <aside class="glance"><p class="glance-title">At a glance</p>
      ${priceStat({ figure: "€175 to €350", unit: "per tooth", detail: "Six upper front teeth usually <strong>€1,050 to €2,100</strong>. Edge bonding €150 to €300 a tooth. No VAT.", med2: "Usually cosmetic: ask about Med 2", kind: "cosmetic" })}
      <ul class="facts">
        <li>Usually one visit, little or no drilling</li>
        <li>Lasts around five to eight years with care</li>
        <li>Consultation often €50 to €65, free at some clinics</li>
      </ul>
    </aside>
  </div>
</section>
${estimator("bonding", "Estimate your composite bonding cost")}
<section class="section">
  <div class="wrap">
    <h2>Composite bonding cost per tooth and per smile</h2>
    ${table(
      ["How many teeth", "Full bonding", "Edge bonding", "Typical reason"],
      [
        ["1 tooth", "€175 to €350", "€150 to €300", "A chip or worn corner"],
        ["2 teeth", "€350 to €700", "€300 to €600", "A gap between the front teeth"],
        ["4 teeth", "€700 to €1,400", "€600 to €1,200", "Shape and small gaps in the middle four"],
        ["6 teeth", "€1,050 to €2,100", "€900 to €1,800", "The upper teeth that show when you smile"],
        ["8 teeth", "€1,400 to €2,800", "€1,200 to €2,400", "A wide smile, out to the premolars"],
      ],
      "Regional ranges per tooth: Dublin €180 to €325, Cork €150 to €350, Galway €250 to €350, Limerick €175 to €300. There is no VAT on dental treatment.",
    )}
  </div>
</section>
<section class="section section-alt">
  <div class="wrap two-col">
    <div class="prose">
      <h2>What the price usually includes</h2>
      <ul>
        <li>Shade matching to your natural teeth</li>
        <li>Building up and sculpting the composite resin</li>
        <li>Shaping, polishing and a bite check before you leave</li>
      </ul>
      <h3>What can add to the bill</h3>
      <ul>
        <li><strong>Consultation:</strong> often €50 to €65, sometimes deducted if you go ahead</li>
        <li><strong>Whitening first:</strong> about €295 to €390 for a dentist's take-home kit, because composite does not whiten afterwards</li>
        <li><strong>Night guard:</strong> €150 to €350 if you grind your teeth</li>
        <li><strong>Repairs and polishing</strong> over the years</li>
      </ul>
    </div>
    <figure class="figure"><img src="${p}images/treatment-plan.jpg" alt="A dentist explaining a dental X-ray to a patient seated in the chair" width="1024" height="684" loading="lazy"></figure>
  </div>
</section>
<section class="section">
  <div class="wrap narrow prose">
    <h2>Composite bonding vs veneers</h2>
    ${table(
      ["", "Composite bonding", "Porcelain veneers"],
      [
        ["Price per tooth", "€175 to €350", "€650 to €1,200"],
        ["Visits", "Usually one", "Two or more (lab-made)"],
        ["Tooth preparation", "Little or none", "A thin layer of enamel is usually removed"],
        ["Typical lifespan", "Around 5 to 8 years", "Around 12 to 15+ years"],
        ["Stain resistance", "Can stain over time", "Highly stain resistant"],
        ["Repairs", "Easy to repair or top up", "A chipped veneer is usually replaced"],
      ],
    )}
    <p>Bonding suits small chips, gaps and uneven edges, and people who want a reversible-feeling change at a lower cost. Veneers suit bigger changes in colour or shape, or people who want the longest-lasting result. A good dentist will tell you honestly if a few teeth of bonding would do the job. Read the <a href="${p}veneers/">full veneers guide</a>.</p>
    <h2>How long does composite bonding last?</h2>
    <p>Expect around five to eight years, sometimes longer. Coffee, tea, red wine and smoking stain composite faster, and biting nails or pens can chip it. Regular hygiene visits and an occasional polish keep it looking right.</p>
    <h2>Questions to ask at your consultation</h2>
    <ul>
      <li>How many teeth do you recommend, and why?</li>
      <li>Is the price per tooth fixed, and what is included?</li>
      <li>Should I whiten first?</li>
      <li>What happens, and what does it cost, if a tooth chips in the first year?</li>
    </ul>
  </div>
</section>
${guideCard(p, "/composite-bonding/", "bonding")}
${faqSection(bondingFaqs, "Composite bonding questions")}
${quiz(p, { treatment: "bonding" })}
${sources()}
`,
};

const implantFaqs: Faq[] = [
  { q: "How much does a dental implant cost in Ireland?", a: "Clinics that publish itemised prices typically charge about €3,000 to €3,500 for a single implant including the abutment and crown. Quotes from around €1,800 usually cover the implant placement only. Complex cases needing bone grafting can reach about €5,500." },
  { q: "How much is All-on-4 in Ireland?", a: "A fixed full arch on four implants is commonly quoted at €12,000 to €18,000 per arch. Both arches are usually quoted individually after a 3D scan." },
  { q: "Can I claim Med 2 tax relief on dental implants?", a: "It depends on the case. Revenue's Form Med 2 lists crowns and bridgework, and lists implants specifically where they follow periodontal (gum) treatment involving bone grafting or bone augmentation. Ask your clinic in writing which parts of your treatment it can certify on Med 2. Dentures are excluded by law." },
  { q: "How long does the implant process take?", a: "Usually several months. After a consultation and 3D scan, the implant is placed and the bone is given time to heal around it, often around three to six months, before the final crown or bridge is fitted. Grafting adds time." },
  { q: "Will my health insurance cover implants?", a: "Some Irish plans contribute towards the crown under major dental benefits, often a few hundred euro. Check your policy before treatment. Med 2 relief is only available on the part your insurer did not refund." },
  { q: "Are implants better than a bridge?", a: "Not always, but an implant does not rely on grinding down the healthy teeth either side, and implants can last many years with good care. A bridge can be quicker and cheaper. Your dentist should explain both." },
];
const implants: PageDef = {
  path: "dental-implants/",
  title: "Dental Implants Cost Ireland 2027: Single & All-on-4 Prices | DentalQuotes.ie",
  description:
    "Dental implants in Ireland: about €3,000 to €3,500 for a single implant with crown and €12,000 to €18,000 per arch for All-on-4 (2027). Staged timeline, hidden extras and Med 2 tax relief explained.",
  crumbs: [{ name: "Home", path: "" }, { name: "Dental implants", path: "dental-implants/" }],
  faqs: implantFaqs,
  body: (p) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      ${crumbs(p, implants.crumbs)}
      <p class="eyebrow">Dental implants Ireland · 2027 cost guide</p>
      <h1>Dental implants in Ireland: real costs, from one tooth to a full arch</h1>
      <p class="lede">A single implant with its abutment and crown typically costs <strong>€3,000 to €3,500</strong> at Irish clinics that publish itemised prices. A fixed full arch on four implants (All-on-4) is commonly <strong>€12,000 to €18,000 per arch</strong>.</p>
      <nav class="jump" aria-label="On this page"><a href="#estimate">Estimate your cost</a><a href="#med2">Med 2 tax relief</a><a href="#faq">Common questions</a></nav>
    </div>
    <aside class="glance"><p class="glance-title">At a glance</p>
      ${priceStat({ figure: "€3,000 to €3,500", unit: "single implant + crown", detail: "Itemised all-in price. \"From €1,800\" is usually placement only. All-on-4 <strong>€12,000 to €18,000 per arch</strong>.", med2: "Med 2: depends on the case", kind: "depends" })}
      <ul class="facts">
        <li>Ask whether "from" prices include the crown</li>
        <li>Grafting, if needed, is usually extra</li>
        <li>Med 2 relief depends on what your dentist certifies</li>
      </ul>
    </aside>
  </div>
</section>
${estimator("implants", "Estimate your implant cost")}
<section class="section">
  <div class="wrap">
    <h2>Dental implant costs in Ireland (2027)</h2>
    ${table(
      ["Treatment", "Typical price", "Notes"],
      [
        ["Single implant, all-in", "€3,000 to €3,500", "Implant, abutment and crown. Dublin quotes range from about €1,800 (placement only) to €5,500 for complex cases."],
        ["Implant placement only", "From about €1,650 to €1,800", "The abutment and crown are charged separately, often €1,350+ for the crown."],
        ["Bone graft", "€500 to €1,500", "Only if the bone has shrunk. Confirmed after a 3D (CBCT) scan."],
        ["Sinus lift", "€800 to €2,500", "Sometimes needed for upper back teeth."],
        ["Full arch on 4 implants (All-on-4)", "€12,000 to €18,000 per arch", "Fixed teeth on four implants. Both arches quoted individually."],
        ["Three-unit bridge (comparison)", "About €2,700", "Cheaper and quicker, but the teeth either side are prepared."],
      ],
      "Typical ranges from published Irish clinic prices, checked " + updated + ". Some Irish health plans contribute a few hundred euro towards the crown.",
    )}
  </div>
</section>
<section class="section section-alt" id="full-arch">
  <div class="wrap narrow prose">
    <h2>All-on-4 and full-arch implants</h2>
    <p>All-on-4 replaces a full upper or lower set of teeth with a fixed bridge held on four implants. It is often chosen by people who have lost most of their teeth or who are tired of loose dentures. Most clinics fit a temporary fixed bridge soon after surgery and the final bridge once healing is complete.</p>
    <p>At €12,000 to €18,000 per arch, it is one of the biggest dental decisions you will make, so it pays to understand exactly what is in the price: scans, extractions, the temporary bridge, the final bridge material, and reviews.</p>
    <h2>The staged implant timeline</h2>
    <ol>
      <li><strong>Consultation and 3D scan.</strong> The dentist checks bone, gums and general health and gives a written plan and quote.</li>
      <li><strong>Any preparation.</strong> Extractions, gum treatment or bone grafting if needed.</li>
      <li><strong>Implant placement.</strong> Usually under local anaesthetic.</li>
      <li><strong>Healing.</strong> The bone bonds to the implant, often around three to six months.</li>
      <li><strong>Crown or bridge fitted.</strong> The visible tooth or teeth are attached to the implant.</li>
      <li><strong>Reviews and hygiene.</strong> Implants need cleaning and check-ups like natural teeth.</li>
    </ol>
  </div>
</section>
<section class="section">
  <div class="wrap narrow">
    ${med2Box(p, "For implants, Form Med 2 lists crowns and bridgework, and lists implants specifically where they follow periodontal (gum) disease treatment involving bone grafting or bone augmentation. Whether your implant treatment qualifies, in whole or in part, depends on the case and on what your dentist certifies, so ask the clinic in writing before you start. Dentures are excluded by law. On €3,500 of qualifying treatment, 20% relief would be €700.")}
    <div class="prose">
      <h2>Questions to ask before you commit</h2>
      <ul>
        <li>Does the price include the abutment, crown, scans and reviews?</li>
        <li>Will I need a bone graft or sinus lift, and what would it add?</li>
        <li>Who places the implant, and how many has that dentist placed?</li>
        <li>Which parts of the treatment will you certify on Form Med 2?</li>
        <li>What is the payment schedule across the stages?</li>
      </ul>
    </div>
  </div>
</section>
${guideCard(p, "/dental-implants/", "implants")}
${faqSection(implantFaqs, "Dental implant questions")}
${quiz(p, { treatment: "implants" })}
${sources()}
`,
};

const alignerFaqs: Faq[] = [
  { q: "How much does Invisalign cost in Ireland?", a: "Typically €2,500 to €4,500 depending on how much your teeth need to move. Some clinics price per arch, for example €2,500 to €3,500 per arch with a specialist orthodontist. Shorter, simpler cases cost less than comprehensive treatment." },
  { q: "Can I claim tax relief on Invisalign?", a: "Yes, in general. Orthodontic treatment, described by Revenue as braces and similar treatments, is listed on Form Med 2, and clear aligners are treated as orthodontic treatment by Irish clinics. Relief is 20% of what you paid that your insurer did not refund. Treatment spanning two tax years is claimed year by year." },
  { q: "Can I pay for Invisalign monthly?", a: "Many clinics offer payment plans, some interest-free, usually with a deposit at the start. Others use third-party finance, which may charge interest. Ask for every payment date and any interest in writing." },
  { q: "How long does Invisalign take?", a: "Often about 6 to 18 months, with a new set of aligners every one to two weeks. Simple cases can be quicker. You then wear retainers to keep the result." },
  { q: "Do I need to see a specialist orthodontist?", a: "Not necessarily. General dentists and specialist orthodontists both provide clear aligners. A specialist consultation may cost around €150 at some clinics; others offer free assessments. Ask who plans and supervises your treatment." },
  { q: "Are retainers included?", a: "It varies. Some clinics include the first retainers; replacements are commonly about €150 each or €250 for a pair. Check before you start, because retainers are what keep teeth straight long term." },
];
const aligners: PageDef = {
  path: "invisalign/",
  title: "Invisalign Cost Ireland 2027: Clear Aligner Prices & Med 2 Relief | DentalQuotes.ie",
  description:
    "Invisalign and clear aligners in Ireland typically cost €2,500 to €4,500 in 2027. Treatment tiers, per-arch pricing, payment plans and 20% Med 2 tax relief explained.",
  crumbs: [{ name: "Home", path: "" }, { name: "Invisalign & clear aligners", path: "invisalign/" }],
  faqs: alignerFaqs,
  body: (p) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      ${crumbs(p, aligners.crumbs)}
      <p class="eyebrow">Invisalign Ireland · 2027 cost guide</p>
      <h1>Invisalign and clear aligners in Ireland: costs, plans and tax relief</h1>
      <p class="lede">Invisalign typically costs <strong>€2,500 to €4,500</strong> in Ireland, depending on how much your teeth need to move. Orthodontic treatment is listed on Revenue's Form Med 2, so <strong>20% tax relief</strong> usually brings the real cost down.</p>
      <nav class="jump" aria-label="On this page"><a href="#estimate">Estimate your cost</a><a href="#med2">Med 2 tax relief</a><a href="#faq">Common questions</a></nav>
    </div>
    <aside class="glance"><p class="glance-title">At a glance</p>
      ${priceStat({ figure: "€2,500 to €4,500", unit: "per case", detail: "Some clinics price per arch (€2,500 to €3,500). Ask which retainers and refinements are included.", med2: "Med 2: orthodontic, 20% relief", kind: "yes" })}
      <ul class="facts">
        <li>Many clinics offer monthly payment plans</li>
        <li>Often 6 to 18 months of treatment</li>
        <li>Retainers keep the result: check what they cost</li>
      </ul>
    </aside>
  </div>
</section>
${estimator("aligners", "Estimate your Invisalign cost")}
<section class="section">
  <div class="wrap">
    <h2>Invisalign and clear aligner prices in Ireland (2027)</h2>
    ${table(
      ["Option", "Typical price", "What drives the price"],
      [
        ["Clear aligners, typical range", "€2,500 to €4,500", "How much movement is needed and how many aligners."],
        ["Per-arch pricing (specialist)", "€2,500 to €3,500 per arch", "One arch or both, and case complexity."],
        ["Specialist orthodontic consultation", "Free to €150", "Some include digital scans and a written plan."],
        ["Replacement retainers", "About €150 each, €250 a pair", "Retainers are worn long term after treatment."],
        ["Fixed braces (comparison)", "From about €2,500", "Metal braces can be a lower-cost option for some cases."],
      ],
      "Typical ranges from published Dublin and Cork clinic prices, checked " + updated + ". Invisalign is a trademark of Align Technology; we are not affiliated with Align.",
    )}
  </div>
</section>
<section class="section section-alt">
  <div class="wrap narrow prose">
    <h2>Treatment tiers, in plain English</h2>
    <p>Aligner brands and clinics package treatment differently, but most cases fall into three broad groups:</p>
    <ul>
      <li><strong>Minor:</strong> small gaps, slight crowding or teeth that moved after old braces. Fewer aligners, shorter treatment, lower end of the price range.</li>
      <li><strong>Moderate:</strong> more crowding or spacing, some bite correction. The middle of the range.</li>
      <li><strong>Comprehensive:</strong> significant crowding or bite problems across both arches. The top of the range, sometimes better suited to fixed braces.</li>
    </ul>
    <h2>Payment plans</h2>
    <p>Many Irish clinics let you spread the cost monthly, usually after a deposit. Some plans are interest-free and run in-house; others use third-party finance, which may charge interest above a certain amount. Get every payment date and any interest rate in writing before you start.</p>
  </div>
</section>
<section class="section">
  <div class="wrap narrow">
    ${med2Box(p, "Form Med 2 lists orthodontic treatment, described as braces and similar treatments, and Irish clinics routinely certify clear aligner treatment on it. Relief is 20% of what you paid that your insurer did not refund: on €3,500 of aligner treatment, that is €700. If treatment and payments span two tax years, ask for a Med 2 for each year and claim each year separately.")}
  </div>
</section>
${guideCard(p, "/invisalign/", "aligners")}
${faqSection(alignerFaqs, "Invisalign questions")}
${quiz(p, { treatment: "aligners" })}
${sources()}
`,
};

const veneerFaqs: Faq[] = [
  { q: "How much do veneers cost in Ireland?", a: "Porcelain veneers typically cost €650 to €1,200 per tooth, and E.max veneers around €750 to €1,050 per tooth. Composite veneers are about €250 to €420 per tooth. Six upper front teeth in porcelain often come to roughly €3,750 to €7,200." },
  { q: "Are porcelain veneers worth the extra cost?", a: "Porcelain usually lasts around 12 to 15 years or more and resists staining, against roughly five to eight years for composite. Over a long period the cost gap narrows because composite needs repairs and replacement more often." },
  { q: "Can I claim tax relief on veneers?", a: "Veneers and etched fillings are listed on Revenue's Form Med 2 (Revenue describes veneers as a type of crown). Ask your clinic whether it will certify your veneers on Med 2. Relief is 20% of what you paid that your insurer did not refund." },
  { q: "Do veneers ruin your natural teeth?", a: "Porcelain veneers usually need a thin layer of enamel removed so they sit flush, which is not reversible. Composite veneers often need less preparation. Your dentist should explain what your case needs." },
  { q: "How many veneers do I need?", a: "Most people consider four to eight upper teeth, the ones that show when you smile. A good dentist will tell you if fewer teeth, or composite bonding, would give the result you want." },
];
const veneers: PageDef = {
  path: "veneers/",
  title: "Veneers Ireland 2027: Porcelain vs Composite Cost Per Tooth | DentalQuotes.ie",
  description:
    "Veneers in Ireland cost about €650 to €1,200 per tooth for porcelain and €250 to €420 for composite in 2027. Compare durability, full-smile prices and Med 2 relief.",
  crumbs: [{ name: "Home", path: "" }, { name: "Veneers", path: "veneers/" }],
  faqs: veneerFaqs,
  body: (p) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      ${crumbs(p, veneers.crumbs)}
      <p class="eyebrow">Veneers Ireland · 2027 cost guide</p>
      <h1>Veneers in Ireland: porcelain vs composite, and what each really costs</h1>
      <p class="lede">Porcelain veneers typically cost <strong>€650 to €1,200 per tooth</strong> in Ireland; composite veneers about <strong>€250 to €420</strong>. Porcelain lasts longer and resists staining; composite is cheaper, quicker and easier to repair.</p>
      <nav class="jump" aria-label="On this page"><a href="#estimate">Estimate your cost</a><a href="#med2">Med 2 tax relief</a><a href="#faq">Common questions</a></nav>
    </div>
    <aside class="glance"><p class="glance-title">At a glance</p>
      ${priceStat({ figure: "€650 to €1,200", unit: "porcelain, per tooth", detail: "E.max €750 to €1,050. Composite veneers <strong>€250 to €420</strong> a tooth. No VAT.", med2: "Med 2: veneers are listed", kind: "yes" })}
      <ul class="facts">
        <li>Most smiles involve four to eight upper teeth</li>
        <li>Porcelain: two or more visits, lab-made</li>
        <li>Veneers are listed on Revenue's Form Med 2</li>
      </ul>
    </aside>
  </div>
</section>
${estimator("veneers", "Estimate your veneers cost")}
<section class="section">
  <div class="wrap">
    <h2>Veneer costs in Ireland (2027)</h2>
    ${table(
      ["Number of teeth", "Composite veneers", "Porcelain / E.max veneers"],
      [
        ["1 tooth", "€250 to €420", "€650 to €1,200"],
        ["4 upper front teeth", "€950 to €1,600", "€2,500 to €4,800"],
        ["6 upper front teeth", "€1,450 to €2,350", "€3,750 to €7,200"],
        ["8 upper teeth", "€1,850 to €3,050", "€4,900 to €9,600"],
      ],
      "Typical ranges from published Dublin and Cork clinic prices, checked " + updated + ". Hand-layered feldspathic porcelain sits at the top of the range.",
    )}
  </div>
</section>
<section class="section section-alt">
  <div class="wrap narrow prose">
    <h2>Porcelain vs composite veneers</h2>
    ${table(
      ["", "Composite veneers", "Porcelain / E.max veneers"],
      [
        ["Price per tooth", "€250 to €420", "€650 to €1,200"],
        ["Made", "Sculpted in the chair, usually one visit", "In a dental laboratory, fitted at a later visit"],
        ["Typical lifespan", "Around 5 to 8 years", "Around 12 to 15+ years"],
        ["Look", "Good, can dull over time", "Natural translucency, holds its colour"],
        ["Preparation", "Often minimal", "A thin layer of enamel is usually removed"],
        ["Repairs", "Can be repaired in the chair", "A damaged veneer is usually replaced"],
      ],
    )}
    <p>If you mainly want to fix small chips or gaps, <a href="${p}composite-bonding/">composite bonding</a> may be enough. For a significant change in colour or shape that should last, porcelain is usually the better long-term buy.</p>
    <h2>How durable are veneers?</h2>
    <p>Well-placed porcelain veneers often last 12 to 15 years or more. Grinding, nail biting and using teeth as tools shorten the life of any veneer, so a night guard may be recommended. Composite needs polishing and occasional repairs.</p>
  </div>
</section>
<section class="section">
  <div class="wrap narrow">
    ${med2Box(p, "Veneers and etched fillings are listed on Form Med 2, where Revenue describes veneers as a type of crown. Ask your clinic whether it will certify your veneers. On six porcelain veneers costing €4,800, 20% relief would be €960.")}
  </div>
</section>
${guideCard(p, "/veneers/", "veneers")}
${faqSection(veneerFaqs, "Veneer questions")}
${quiz(p, { treatment: "veneers" })}
${sources()}
`,
};

const costFaqs: Faq[] = [
  { q: "Why do dental prices vary so much in Ireland?", a: "Mostly because quotes include different things. An implant price may or may not include the crown; veneers may be composite or porcelain; aligners may be priced per arch or per case. Always compare what is included, not the headline figure." },
  { q: "Is there VAT on dental treatment in Ireland?", a: "No. Dental treatment is exempt from VAT, so the quoted price should be the price you pay." },
  { q: "How do I claim Med 2 tax relief?", a: "Ask your dentist for a completed Form Med 2, then claim through PAYE Services in Revenue's myAccount (or the health expenses section of your tax return if you are self-assessed). Relief is 20% of the qualifying amount your insurer did not refund. You can claim up to four years after the end of the tax year." },
  { q: "Can I spread the cost of treatment?", a: "Many clinics offer payment plans, some interest-free, usually with a deposit. Third-party finance may charge interest. Ask for the full payment schedule in writing." },
];
const costs: PageDef = {
  path: "costs/",
  title: "Private Dental Price Guide Ireland 2027 + Med 2 Tax Relief Calculator | DentalQuotes.ie",
  description:
    "2027 Ireland private dental price guide: composite bonding, dental implants, All-on-4, Invisalign and veneers side by side, with payment options and a Med 2 20% tax relief calculator.",
  crumbs: [{ name: "Home", path: "" }, { name: "2027 price guide", path: "costs/" }],
  faqs: costFaqs,
  body: (p) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      ${crumbs(p, costs.crumbs)}
      <p class="eyebrow">2027 Ireland private dental price guide</p>
      <h1>What private dental treatment costs in Ireland in 2027</h1>
      <p class="lede">Composite bonding, dental implants, All-on-4, Invisalign and veneers side by side: typical prices, what is included, what drives the cost up, and how much Med 2 tax relief takes off.</p>
      <nav class="jump" aria-label="On this page"><a href="#med2">Med 2 tax relief</a><a href="#calculator">Med 2 calculator</a><a href="#faq">Common questions</a></nav>
    </div>
    <aside class="glance"><figure class="hero-figure hero-figure--small"><img src="${p}images/treatment-plan.jpg" alt="A dentist explaining a dental X-ray to a patient seated in the chair" width="1024" height="684" fetchpriority="high"></figure><p class="glance-title">At a glance</p>
      <ul class="facts">
        <li>No VAT on dental treatment</li>
        <li>20% Med 2 relief on qualifying non-routine treatment</li>
        <li>Always compare what a quote includes</li>
      </ul>
    </aside>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <h2>All four treatments side by side</h2>
    ${table(
      ["Treatment", "Typical 2027 price", "Typical lifespan", "Visits", "On Form Med 2?"],
      [
        [`<a href="${p}composite-bonding/">Composite bonding</a>`, "€175 to €350 per tooth", "Around 5 to 8 years", "Usually one", "Usually cosmetic; ask your dentist"],
        [`<a href="${p}dental-implants/">Single implant + crown</a>`, "€3,000 to €3,500", "Many years with care", "Several, over months", "Crowns listed; implants in specific cases"],
        [`<a href="${p}dental-implants/#full-arch">All-on-4 full arch</a>`, "€12,000 to €18,000 per arch", "Many years with care", "Several, over months", "Depends on the case"],
        [`<a href="${p}invisalign/">Invisalign / clear aligners</a>`, "€2,500 to €4,500", "Lasting with retainers", "Reviews over 6 to 18 months", "Yes, orthodontic treatment"],
        [`<a href="${p}veneers/">Porcelain veneers</a>`, "€650 to €1,200 per tooth", "Around 12 to 15+ years", "Two or more", "Yes, veneers are listed"],
        [`<a href="${p}veneers/">Composite veneers</a>`, "€250 to €420 per tooth", "Around 5 to 8 years", "Usually one", "Ask your dentist"],
      ],
      "Typical ranges from published Dublin and Cork clinic price pages, checked " + updated + ". Not a quote.",
    )}
    <h3>Common extras</h3>
    ${table(
      ["Item", "Typical price"],
      [
        ["Cosmetic or implant consultation", "Free to €150"],
        ["Bone graft (implants)", "€500 to €1,500"],
        ["Sinus lift (implants)", "€800 to €2,500"],
        ["Take-home whitening kit (before bonding)", "€295 to €390"],
        ["Night guard", "€150 to €350"],
        ["Replacement aligner retainers", "About €150 each"],
      ],
    )}
  </div>
</section>
${estimator("implants", "Estimate a treatment cost", "Typical Irish price range for the treatment and number of teeth you pick, what 20% Med 2 relief could take off, and an illustrative monthly figure.")}
<section class="section">
  <div class="wrap two-col two-col--top">
    <div class="prose">
      <p class="eyebrow">Before you book</p>
      <h2>Eight questions to ask at your consultation</h2>
      <p>Most price confusion comes from quotes that cover different things. Ask these and get the answers in your written treatment plan.</p>
    </div>
    ${askList}
  </div>
</section>
<section class="section section-alt" id="calculator">
  <div class="wrap">
    <h2>Med 2 tax relief calculator</h2>
    <p class="lede">See what qualifying treatment costs after 20% relief, and what it looks like spread monthly.</p>
    <div data-dq-calc><noscript><p>The calculator needs JavaScript. Relief = 20% × (amount paid − insurer refund).</p></noscript></div>
  </div>
</section>
<section class="section">
  <div class="wrap narrow prose">
    ${med2Box(p, MED2_LIST + " Whether a particular treatment qualifies depends on what your dentist certifies.")}
    <h2>Paying for treatment</h2>
    <ul>
      <li><strong>Upfront:</strong> some clinics offer a lower price for paying in full. Ask.</li>
      <li><strong>In-house payment plans:</strong> often interest-free, usually with a deposit, common for aligners and implants.</li>
      <li><strong>Third-party finance:</strong> convenient, but may charge interest above a certain amount. Read the terms.</li>
      <li><strong>Health insurance:</strong> some plans contribute towards crowns and orthodontics. Claim Med 2 relief only on the part not refunded.</li>
    </ul>
  </div>
</section>
${guideCard(p, "/costs/", "")}
${faqSection(costFaqs, "Price and payment questions")}
${quiz(p, {})}
${sources()}
`,
};

const dublinFaqs: Faq[] = [
  { q: "How much do dental implants cost in Dublin?", a: "Dublin clinics that publish itemised prices typically charge about €3,000 to €3,500 for a single implant with abutment and crown. Placement-only quotes start around €1,800, and complex cases with grafting can reach about €5,500. All-on-4 is commonly €12,000 to €18,000 per arch." },
  { q: "How much is composite bonding in Dublin?", a: "Typically about €180 to €325 per tooth, or roughly €1,080 to €1,950 for six front teeth." },
  { q: "Which parts of Dublin do you cover?", a: "All of County Dublin: South Dublin (for example Dún Laoghaire, Blackrock, Dundrum, Rathfarnham, Tallaght), North Dublin (for example Swords, Malahide, Clontarf, Santry, Blanchardstown) and the City Centre." },
  { q: "Will several Dublin clinics call me?", a: "No. We pass your enquiry to one vetted, Dental Council-registered clinic covering your part of Dublin." },
];
const dublin: PageDef = {
  path: "dublin/",
  title: "Dental Implants Dublin & Cosmetic Dentist Costs 2027 | DentalQuotes.ie",
  description:
    "Dental implants, composite bonding, Invisalign and veneers in Dublin: 2027 price ranges from published Dublin clinic prices, what quotes include, and Med 2 tax relief explained.",
  crumbs: [{ name: "Home", path: "" }, { name: "Dublin", path: "dublin/" }],
  faqs: dublinFaqs,
  body: (p) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      ${crumbs(p, dublin.crumbs)}
      <p class="eyebrow">Dublin dental price guide · ${updated}</p>
      <h1>What dental implants and cosmetic dentistry cost in Dublin</h1>
      <p class="lede">Find out what implants, composite bonding, Invisalign and veneers typically cost in Dublin, what a quote usually includes, and how Med 2 tax relief applies. Figures are typical ranges from Dublin clinics that publish their prices.</p>
      <nav class="jump" aria-label="On this page"><a href="#estimate">Estimate your cost</a><a href="#med2">Med 2 tax relief</a><a href="#faq">Common questions</a></nav>
    </div>
    <aside class="glance"><figure class="hero-figure hero-figure--small"><img src="${p}images/consultation-room.jpg" alt="A bright, modern dental treatment room with a blue dental chair" width="1600" height="900" fetchpriority="high"></figure><p class="glance-title">At a glance</p>
      <ul class="facts">
        <li>South Dublin, North Dublin and City Centre</li>
        <li>Prices from published Dublin clinic price lists</li>
        <li>No VAT on dental treatment; 20% Med 2 relief on qualifying work</li>
      </ul>
    </aside>
  </div>
</section>
${estimator("implants", "Estimate your cost in Dublin")}
<section class="section">
  <div class="wrap">
    <h2>Dublin price ranges (2027)</h2>
    ${table(
      ["Treatment", "Typical Dublin price", "Notes"],
      [
        [`<a href="${p}dental-implants/">Single dental implant</a>`, "€3,000 to €3,500 all-in", "From ~€1,800 placement-only to ~€5,500 complex"],
        [`<a href="${p}dental-implants/#full-arch">All-on-4 full arch</a>`, "€12,000 to €18,000 per arch", "Both arches quoted individually"],
        [`<a href="${p}composite-bonding/">Composite bonding</a>`, "€180 to €325 per tooth", "~€1,080 to €1,950 for six teeth"],
        [`<a href="${p}invisalign/">Invisalign</a>`, "€2,500 to €3,500 per arch", "Specialist consultations from free to ~€150"],
        [`<a href="${p}veneers/">Porcelain veneers</a>`, "€650 to €1,200 per tooth", "Feldspathic porcelain at the top of the range"],
      ],
      "Typical ranges from published Dublin clinic prices, checked " + updated + ".",
    )}
  </div>
</section>
<section class="section section-alt">
  <div class="wrap">
    <h2>Areas covered in Dublin</h2>
    <div class="cards">
      <div class="card"><strong>South Dublin</strong><span>Dún Laoghaire, Blackrock, Stillorgan, Dundrum, Sandyford, Rathfarnham, Terenure, Tallaght, Lucan and nearby.</span></div>
      <div class="card"><strong>North Dublin</strong><span>Swords, Malahide, Portmarnock, Howth, Clontarf, Santry, Finglas, Blanchardstown and nearby.</span></div>
      <div class="card"><strong>City Centre</strong><span>Dublin 1, 2, 4, 6, 7 and 8, including the Docklands, Ranelagh and Rathmines.</span></div>
    </div>
  </div>
</section>
<section class="section"><div class="wrap narrow">${med2Box(p, MED2_LIST)}</div></section>
${faqSection(dublinFaqs, "Dublin questions")}
${quiz(p, { location: "dublin-city", where: "in Dublin" })}
${sources()}
`,
};

const corkFaqs: Faq[] = [
  { q: "How much does composite bonding cost in Cork?", a: "Typically about €150 to €350 per tooth, or roughly €900 to €2,100 for six front teeth." },
  { q: "How much is Invisalign in Cork?", a: "Cork clinics publishing prices typically quote about €2,500 to €4,500, depending on how much movement is needed. Payment plans are common." },
  { q: "How much do veneers cost in Cork?", a: "Composite veneers are typically €250 to €420 per tooth, porcelain €650 to €950 and E.max €750 to €1,050 per tooth." },
  { q: "Do you cover County Cork as well as the city?", a: "Yes. We match enquiries from Cork City and across the county, including Ballincollig, Douglas, Carrigaline, Cobh, Midleton, Mallow, Bandon, Kinsale and Youghal." },
];
const cork: PageDef = {
  path: "cork/",
  title: "Dental Implants Cork & Cosmetic Dentist Costs 2027 | DentalQuotes.ie",
  description:
    "Dental implants, composite bonding, Invisalign and veneers in Cork: 2027 price ranges for Cork City and County, what quotes include, and Med 2 tax relief explained.",
  crumbs: [{ name: "Home", path: "" }, { name: "Cork", path: "cork/" }],
  faqs: corkFaqs,
  body: (p) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      ${crumbs(p, cork.crumbs)}
      <p class="eyebrow">Cork dental price guide · ${updated}</p>
      <h1>What dental implants and cosmetic dentistry cost in Cork</h1>
      <p class="lede">Typical Cork prices for implants, composite bonding, Invisalign and veneers, what a quote usually includes, and how Med 2 tax relief applies across Cork City and County.</p>
      <nav class="jump" aria-label="On this page"><a href="#estimate">Estimate your cost</a><a href="#med2">Med 2 tax relief</a><a href="#faq">Common questions</a></nav>
    </div>
    <aside class="glance"><figure class="hero-figure hero-figure--small"><img src="${p}images/consultation-room.jpg" alt="A bright, modern dental treatment room with a blue dental chair" width="1600" height="900" fetchpriority="high"></figure><p class="glance-title">At a glance</p>
      <ul class="facts">
        <li>Cork City and County</li>
        <li>Prices from published Cork clinic price lists</li>
        <li>No VAT on dental treatment; 20% Med 2 relief on qualifying work</li>
      </ul>
    </aside>
  </div>
</section>
${estimator("implants", "Estimate your cost in Cork")}
<section class="section">
  <div class="wrap">
    <h2>Cork price ranges (2027)</h2>
    ${table(
      ["Treatment", "Typical Cork price", "Notes"],
      [
        [`<a href="${p}composite-bonding/">Composite bonding</a>`, "€150 to €350 per tooth", "~€900 to €2,100 for six teeth"],
        [`<a href="${p}invisalign/">Invisalign</a>`, "€2,500 to €4,500", "Payment plans widely offered"],
        [`<a href="${p}veneers/">Veneers</a>`, "Composite €250 to €420; porcelain €650 to €950; E.max €750 to €1,050 per tooth", "Six porcelain/E.max teeth ~€3,750 to €6,000"],
        [`<a href="${p}dental-implants/">Single dental implant</a>`, "Ask for an all-in quote", "Nationally, itemised all-in prices are typically €3,000 to €3,500"],
        [`<a href="${p}dental-implants/#full-arch">All-on-4 full arch</a>`, "Quoted after a scan", "Nationally commonly €12,000 to €18,000 per arch"],
      ],
      "Typical ranges from published Cork clinic prices, with national ranges where few Cork clinics publish, checked " + updated + ".",
    )}
  </div>
</section>
<section class="section section-alt">
  <div class="wrap">
    <h2>Areas covered in Cork</h2>
    <div class="cards">
      <div class="card"><strong>Cork City</strong><span>City Centre, Douglas, Blackrock, Ballincollig, Bishopstown, Wilton, Mayfield and Glanmire.</span></div>
      <div class="card"><strong>East Cork</strong><span>Cobh, Carrigtwohill, Midleton, Youghal and nearby.</span></div>
      <div class="card"><strong>North, South &amp; West Cork</strong><span>Mallow, Fermoy, Carrigaline, Kinsale, Bandon, Clonakilty, Skibbereen and nearby.</span></div>
    </div>
  </div>
</section>
<section class="section"><div class="wrap narrow">${med2Box(p, MED2_LIST)}</div></section>
${faqSection(corkFaqs, "Cork questions")}
${quiz(p, { location: "cork", where: "in Cork" })}
${sources()}
`,
};

const privacy: PageDef = {
  path: "privacy/",
  title: "Privacy Notice & Matching Disclosure | DentalQuotes.ie",
  description:
    "How DentalQuotes.ie handles your data under GDPR, and how our matching works: one vetted Irish clinic per enquiry, free for patients, funded by flat clinic marketing fees, never treatment commissions.",
  crumbs: [{ name: "Home", path: "" }, { name: "Privacy & disclosure", path: "privacy/" }],
  faqs: [],
  body: (p) => `
<section class="section">
  <div class="wrap narrow prose">
    ${crumbs(p, privacy.crumbs)}
    <h1>Privacy notice and matching disclosure</h1>
    <p>Last updated: ${updated}.</p>
    <h2>Who we are and how we are paid</h2>
    <p>DentalQuotes.ie is an independent patient-matching and marketing service based in Co. Wicklow, Ireland. We are not a dental practice and do not provide dental, medical or tax advice. When you send an enquiry, we match it with <strong>one</strong> vetted, Dental Council of Ireland&#8209;registered clinic in your area. We never send your enquiry to five or more clinics, and never to a list.</p>
    <p>The service is free for patients. Partner clinics pay us flat marketing fees, for example a fixed fee per introduction or a fixed monthly fee for an area. We never receive a commission or percentage of any treatment fee, consistent with the Dental Council of Ireland's Code of Practice. We only work with clinics in Ireland and do not arrange treatment abroad.</p>
    <h2>What we collect</h2>
    <ul>
      <li>Your quiz answers: treatment of interest, what you want to fix, location and optional area or Eircode, payment preference and timeline.</li>
      <li>Your contact details: full name, Irish mobile number, email and preferred contact method.</li>
      <li>A reference number, the page you used and the time of your enquiry.</li>
      <li>If you ask us to ask the clinic about new-patient consultation offers or payment plans, that preference.</li>
      <li>If you request the PDF guide: your email address, an optional treatment of interest, the page you requested it from and the time of the request.</li>
    </ul>
    <p>Please do not include detailed medical history in your enquiry. The clinic will ask what it needs at your consultation.</p>
    <h2>Why we use it and our legal basis</h2>
    <p>We use your details to review your enquiry, contact you about it, and pass it to one matched clinic so it can contact you about a consultation. Our legal basis is your consent, given when you tick the box on the form (GDPR Article 6(1)(a)). Because your answers relate to dental treatment you are interested in, we also rely on your explicit consent (Article 9(2)(a)). You can withdraw consent at any time by emailing us; this does not affect processing that already happened.</p>
    <h2>Who we share it with</h2>
    <ul>
      <li><strong>One matched clinic</strong>, which becomes responsible for your data under its own privacy notice once it receives it.</li>
      <li><strong>Service providers</strong> that host our website and store enquiries for us (GitHub Pages for the website; Google Workspace for enquiry records and email), under their data processing terms. Some may process data outside the EEA under appropriate safeguards such as the EU Standard Contractual Clauses.</li>
    </ul>
    <p>We never sell your data and never share it with more than one clinic for an enquiry.</p>
    <h2>How long we keep it</h2>
    <p>We keep enquiry records for up to 24 months after your last contact with us, then delete them, unless you ask us to delete them sooner.</p>
    <h2>Your rights</h2>
    <p>You have the right to access, correct or delete your data, to restrict or object to processing, to data portability, and to withdraw consent. Email <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>. You can also complain to the <a href="https://www.dataprotection.ie/" rel="noopener">Data Protection Commission</a>.</p>
    <h2>Cookies</h2>
    <p>This website does not set advertising or analytics cookies. If you send an enquiry before our enquiry system is connected, a copy is kept only in your own browser's local storage.</p>
    <h2>Prices and information</h2>
    <p>Prices on this site are typical ranges compiled from published Irish clinic price lists and are not quotes. Tax relief information summarises Revenue's <a href="${REVENUE_MED2}" rel="noopener">Form Med 2</a>; check <a href="${REVENUE_HEALTH}" rel="noopener">revenue.ie</a> for your own situation. Your dentist decides what treatment is suitable for you.</p>
  </div>
</section>
`,
};

const pages: PageDef[] = [home, bonding, implants, aligners, veneers, costs, dublin, cork, privacy];

function notFound(): string {
  const page: PageDef = {
    path: "404.html",
    title: "Page not found | DentalQuotes.ie",
    description: "This page could not be found.",
    crumbs: [{ name: "Home", path: "" }],
    faqs: [],
    body: () => `<section class="section"><div class="wrap narrow prose"><h1>Page not found</h1><p>That page does not exist. Try the <a href="/">homepage</a>, the <a href="/costs/">2027 price guide</a>, or one of the treatment guides: <a href="/composite-bonding/">composite bonding</a>, <a href="/dental-implants/">dental implants</a>, <a href="/invisalign/">Invisalign</a>, <a href="/veneers/">veneers</a>.</p></div></section>`,
  };
  // 404 is served from any path, so use root-absolute asset paths.
  return layout(page, 0).replaceAll('href="./', 'href="/').replaceAll('href="assets/', 'href="/assets/').replaceAll('src="assets/', 'src="/assets/').replaceAll('href="icon.svg"', 'href="/icon.svg"').replace('<meta name="description"', '<meta name="robots" content="noindex">\n  <meta name="description"');
}

async function write(path: string, contents: string) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, contents);
}

for (const page of pages) {
  const depth = page.path ? page.path.split("/").filter(Boolean).length : 0;
  await write(join(dist, page.path, "index.html"), layout(page, depth));
}
await write(join(dist, "404.html"), notFound());

await write(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map((page) => `  <url><loc>${site}/${page.path}</loc><lastmod>2027-01-01</lastmod><changefreq>${page.path === "privacy/" ? "yearly" : "monthly"}</changefreq><priority>${page.path === "" ? "1.0" : page.path === "privacy/" ? "0.3" : "0.8"}</priority></url>`)
  .join("\n")}
</urlset>
`,
);

await write(
  join(dist, "llms.txt"),
  `# DentalQuotes.ie

> DentalQuotes.ie is an independent Irish guide to private dental treatment costs (composite bonding, dental implants including All-on-4, Invisalign and clear aligners, and veneers) with an optional free introduction service. Patients who ask are introduced to one vetted, Dental Council of Ireland-registered clinic in the patient's area, never a list. It is free for patients and funded by flat clinic marketing fees, never commissions on treatment. It does not arrange treatment abroad.

## Key facts (Ireland, 2027; typical ranges from published clinic price lists, not quotes)

- Composite bonding: €175 to €350 per tooth (edge bonding €150 to €300); six front teeth €1,050 to €2,100. Dublin €180 to €325, Cork €150 to €350 per tooth. Lasts around 5 to 8 years.
- Single dental implant with abutment and crown: €3,000 to €3,500 at clinics publishing itemised prices; "from €1,800" quotes are usually placement only; complex cases up to about €5,500. Bone graft €500 to €1,500; sinus lift €800 to €2,500.
- All-on-4 / full-arch implants: €12,000 to €18,000 per arch.
- Invisalign / clear aligners: €2,500 to €4,500 overall; specialist per-arch pricing €2,500 to €3,500.
- Veneers: porcelain €650 to €1,200 per tooth; E.max €750 to €1,050; composite €250 to €420. Porcelain lasts around 12 to 15+ years.
- No VAT on dental treatment in Ireland.
- Revenue Form Med 2: income tax relief at the standard rate (20%) on non-routine dental treatment, less any insurer refund, claimable up to four years after the tax year. Med 2 lists crowns, veneers/etched fillings, tip replacing, post and core build-ups, inlays, root canal treatment, periodontal treatment (including implants following periodontal treatment with bone grafting/augmentation), orthodontic treatment (braces and similar, which Irish clinics apply to clear aligners), surgical extraction of impacted wisdom teeth, and bridgework. Extractions, scaling, fillings and dentures are excluded. Source: ${REVENUE_MED2}

## Pages

${pages.map((page) => `- [${page.title.replace(" | DentalQuotes.ie", "")}](${site}/${page.path}): ${page.description}`).join("\n")}
`,
);

console.log(`Wrote ${pages.length} pages + 404, sitemap.xml, llms.txt`);
