import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { CONTACT_EMAIL } from "../src/config";

const dist = "dist";
const site = "https://dentalquotes.ie";
const brand = "DentalQuotes.ie";
const updated = "December 2026";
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

const logo = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#1d3557"/><path d="M22 16c-6 0-9 5-8 11 1 5 3 8 4 14 1 5 2 8 5 8 3 0 3-5 5-9 1-2 3-2 4 0 2 4 2 9 5 9 3 0 4-3 5-8 1-6 3-9 4-14 1-6-2-11-8-11-4 0-6 2-8 2s-4-2-8-2z" fill="#f6f4ef"/></svg>`;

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
      "Independent Irish guide to private dental treatment costs and a free patient-matching service that introduces each enquiry to one vetted, Dental Council-registered clinic in the patient's area.",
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
  <meta name="theme-color" content="#1d3557">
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
      <a class="brand" href="${p || "./"}">${logo}<strong>DentalQuotes<span>.ie</span></strong></a>
      <nav class="site-nav" aria-label="Main">
        <a href="${p}composite-bonding/">Bonding</a>
        <a href="${p}dental-implants/">Implants</a>
        <a href="${p}invisalign/">Invisalign</a>
        <a href="${p}veneers/">Veneers</a>
        <a href="${p}costs/">Price guide</a>
        <a href="${p}dublin/">Dublin</a>
        <a href="${p}cork/">Cork</a>
        <a class="nav-cta" href="${page.path === "privacy/" || page.path === "404.html" ? (p || "./") + "#quiz" : "#quiz"}">Get matched</a>
      </nav>
    </div>
  </header>
  <p class="notice"><span class="wrap" style="display:block">Independent guide &amp; patient-matching service. Free for patients. One Dental Council&#8209;registered clinic per enquiry, never a list.</span></p>
  <main>
${page.body(p)}
  </main>
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <h4>DentalQuotes.ie</h4>
          <p>An independent Irish guide to private dental costs. We match each enquiry with one vetted, Dental Council&#8209;registered clinic in the patient's area. Patients pay nothing; clinics pay a flat marketing fee, never a commission on treatment.</p>
        </div>
        <div>
          <h4>Treatment guides</h4>
          <ul>
            <li><a href="${p}composite-bonding/">Composite bonding</a></li>
            <li><a href="${p}dental-implants/">Dental implants &amp; All-on-4</a></li>
            <li><a href="${p}invisalign/">Invisalign &amp; clear aligners</a></li>
            <li><a href="${p}veneers/">Veneers</a></li>
            <li><a href="${p}costs/">2026 price guide &amp; Med 2</a></li>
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
      <p class="footer-small">General information only, not dental, medical or tax advice. Prices are typical ranges from published Irish clinic price lists (${updated}); your clinic gives you its own written quote after an examination. We do not arrange treatment abroad. © 2026 DentalQuotes.ie</p>
    </div>
  </footer>
  <a class="mobile-cta" href="${page.path === "privacy/" || page.path === "404.html" ? (p || "./") + "#quiz" : "#quiz"}" data-mobile-cta><span>Get matched with one clinic</span><small>Free · 1 min</small></a>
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

function quiz(p: string, opts: { treatment?: string; location?: string; heading?: string; intro?: string } = {}): string {
  return `<div class="quiz-card" id="quiz">
  <h2>${opts.heading ?? "Get matched with one vetted clinic"}</h2>
  <p>${opts.intro ?? "Six quick questions, about a minute. Free, no obligation."}</p>
  <ul class="quiz-trust"><li>Free</li><li>1 clinic, not 5</li><li>About 60 seconds</li></ul>
  <div data-dq-quiz data-treatment="${opts.treatment ?? ""}" data-location="${opts.location ?? ""}" data-privacy="${p}privacy/">
    <noscript><p class="quiz-fallback">The matching quiz needs JavaScript. Please enable it to send an enquiry.</p></noscript>
  </div>
</div>`;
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

function ctaBand(text = "Tell us what you need and we will introduce you to one vetted clinic near you."): string {
  return `<section class="cta-band"><div class="wrap"><h2>Ready to talk to a clinic?</h2><p>${text}</p><a class="button" href="#quiz">Start the 1-minute quiz</a></div></section>`;
}

function sources(extra = ""): string {
  return `<section class="section"><div class="wrap narrow sources"><h2 style="font-size:1.2rem">Sources and how we price</h2><p>Price ranges are compiled from the published price pages of private dental clinics in Dublin and Cork, checked in ${updated}. They are typical ranges, not quotes. Tax relief information is from Revenue's <a href="${REVENUE_MED2}" rel="noopener">Form Med 2</a> and <a href="${REVENUE_HEALTH}" rel="noopener">health expenses guidance</a>. You can check any dentist on the <a href="${DENTAL_COUNCIL}" rel="noopener">Dental Council of Ireland</a> register. ${extra}</p></div></section>`;
}

const howMatching = `<ol class="steps timeline">
  <li><strong>You answer six questions</strong>Treatment, what you want to fix, where you are, how you would like to pay and when.</li>
  <li><strong>We check the fit</strong>We read every enquiry and may contact you once to confirm the details before anything is shared.</li>
  <li><strong>One clinic, not five</strong>Your enquiry goes to a single vetted, Dental Council&#8209;registered clinic covering your area. Your phone does not ring off the hook.</li>
  <li><strong>The clinic gives you a written quote</strong>After an examination, the clinic explains your options and price. Booking is your decision.</li>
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

function trustRow(): string {
  return `<ul class="trust-row">
  <li>${check}Dental Council&#8209;registered clinics only</li>
  <li>${check}One clinic per enquiry, not five</li>
  <li>${check}Free for patients, no obligation</li>
  <li>${check}Irish clinics only, no dental tourism</li>
</ul>`;
}

type Tile = { id: string; name: string; price: string; unit: string };
const TILES: Tile[] = [
  { id: "bonding", name: "Composite bonding", price: "€175–€350", unit: "per tooth" },
  { id: "implants", name: "Dental implant", price: "€3,000–€3,500", unit: "with crown" },
  { id: "fullarch", name: "All-on-4 full arch", price: "€12k–€18k", unit: "per arch" },
  { id: "aligners", name: "Invisalign / aligners", price: "€2,500–€4,500", unit: "per case" },
  { id: "veneers", name: "Porcelain veneers", price: "€650–€1,200", unit: "per tooth" },
  { id: "unsure", name: "Not sure yet", price: "Help me choose", unit: "free" },
];

function treatmentTiles(label = "Start with a treatment"): string {
  return `<div class="picker">
  <p class="picker-label">${label}<span>Typical 2026 Irish prices · tap to start</span></p>
  <div class="tiles">${TILES.map(
    (t) => `<button type="button" class="tile${t.id === "unsure" ? " tile--ghost" : ""}" data-preset-treatment="${t.id}"><span class="tile-name">${t.name}</span><span class="tile-price">${t.price}</span><span class="tile-unit">${t.unit}</span></button>`,
  ).join("")}</div>
</div>`;
}

type Pill = { id: string; name: string };
const COUNTY_PILLS: Pill[] = [
  { id: "dublin-south", name: "Dublin South" },
  { id: "dublin-north", name: "Dublin North" },
  { id: "dublin-city", name: "Dublin City" },
  { id: "cork", name: "Cork" },
  { id: "galway", name: "Galway" },
  { id: "limerick", name: "Limerick" },
  { id: "kildare-wicklow-meath", name: "Kildare · Wicklow · Meath" },
  { id: "other", name: "Elsewhere" },
];
function locationPills(pills: Pill[] = COUNTY_PILLS, label = "Where are you?"): string {
  return `<div class="pills" role="group" aria-label="${label}"><span class="pills-label">${label}</span>${pills
    .map((c) => `<button type="button" class="pill" data-preset-location="${c.id}">${c.name}</button>`)
    .join("")}</div>`;
}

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

// ---------- PAGES ----------
const homeFaqs: Faq[] = [
  { q: "Is DentalQuotes.ie a dental clinic?", a: "No. We are an independent guide and patient-matching service. We do not examine patients or provide treatment. We introduce your enquiry to one vetted, Dental Council-registered clinic in your area, and that clinic examines you and gives you its own written quote." },
  { q: "Does it cost anything to use?", a: "No. The service is free for patients. Partner clinics pay us a flat marketing fee for introductions. We never take a percentage or commission on your treatment, so the price you pay the clinic is the clinic's normal price." },
  { q: "How many clinics will contact me?", a: "One. Your details go to a single clinic covering your area, never a list of five or more. If that clinic is not the right fit, tell us and we can suggest another, one at a time." },
  { q: "How much do dental implants cost in Ireland?", a: "Clinics that publish itemised prices typically quote about €3,000 to €3,500 for a single implant with its abutment and crown. Headline prices from about €1,800 are often for the implant placement only. A fixed full arch on four implants (All-on-4) is commonly quoted at €12,000 to €18,000 per arch." },
  { q: "Can I claim tax back on dental treatment?", a: "Often, yes. Revenue gives 20% income tax relief on non-routine dental treatment listed on Form Med 2, such as crowns, veneers, orthodontic treatment (including clear aligners) and bridgework. Your dentist signs the Med 2 and you claim through myAccount. Routine work such as fillings, scaling, extractions and dentures does not qualify." },
  { q: "Do you arrange treatment abroad?", a: "No. We only work with clinics in Ireland that are registered with the Dental Council of Ireland, so aftercare is local if you need it." },
];

const home: PageDef = {
  path: "",
  title: "Dental Implants, Bonding, Invisalign & Veneers Costs Ireland 2026 | DentalQuotes.ie",
  description:
    "Compare 2026 Irish prices for composite bonding, dental implants, Invisalign and veneers, check Med 2 tax relief, then get matched with one vetted Dental Council-registered clinic near you. Free.",
  crumbs: [{ name: "Home", path: "" }],
  faqs: homeFaqs,
  body: (p) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <p class="eyebrow">Independent Irish dental cost guide <span class="chip">Prices checked ${updated}</span></p>
      <h1>What private dental treatment costs in Ireland. Then one good clinic, not five.</h1>
      <p class="lede">Plain 2026 prices for composite bonding, implants, Invisalign and veneers, what 20% Med 2 tax relief takes off, and an introduction to <strong>one</strong> vetted, Dental Council&#8209;registered clinic near you.</p>
      ${trustRow()}
      ${treatmentTiles()}
      ${locationPills()}
    </div>
    ${quiz(p)}
  </div>
</section>
${estimator("bonding")}
<section class="section" id="costs">
  <div class="wrap">
    <p class="eyebrow">2026 price summary</p>
    <h2>What private dental treatment costs in Ireland</h2>
    <p class="lede">Typical ranges from Irish clinics that publish their prices. There is no VAT on dental treatment. Always ask what a quote includes.</p>
    ${table(
      ["Treatment", "Typical price", "What the price usually covers", "Med 2 relief"],
      [
        [`<a href="${p}composite-bonding/">Composite bonding</a>`, "€175–€350 per tooth<br>€1,050–€2,100 for 6 front teeth", "Shade match, building up and shaping the composite, polishing. Consultation often €50–€65 extra or free.", "Usually treated as cosmetic. Ask your dentist."],
        [`<a href="${p}dental-implants/">Single dental implant</a>`, "€3,000–€3,500 all-in", "Implant, abutment and crown. Bone grafting (€500–€1,500) or a sinus lift (€800–€2,500) is extra if needed.", "Depends on the case. Crowns are listed on Med 2."],
        [`<a href="${p}dental-implants/#full-arch">Full arch (All-on-4)</a>`, "€12,000–€18,000 per arch", "A fixed bridge of teeth on four implants, scans and planning. Both arches are quoted individually.", "Depends on the case. Ask what your dentist can certify."],
        [`<a href="${p}invisalign/">Invisalign / clear aligners</a>`, "€2,500–€4,500", "Aligners and reviews. Some clinics price per arch (€2,500–€3,500). Retainers vary.", "Yes, as orthodontic treatment."],
        [`<a href="${p}veneers/">Porcelain veneers</a>`, "€650–€1,200 per tooth", "Lab-made porcelain or E.max, fitted over two or more visits. Composite veneers €250–€420 per tooth.", "Veneers are listed on Med 2."],
      ],
      `Full breakdown in the <a href="${p}costs/">2026 Ireland price guide</a>. Prices checked ${updated}.`,
    )}
  </div>
</section>
<section class="section section-alt" id="how-it-works">
  <div class="wrap">
    <p class="eyebrow">What happens next</p>
    <h2>One clinic, not five</h2>
    <p class="lede">Lead websites often sell the same enquiry to several clinics at once, so your phone rings all week. We do the opposite: one enquiry, one clinic, chosen for your treatment and your area.</p>
    ${howMatching}
  </div>
</section>
<section class="section">
  <div class="wrap narrow">${med2Box(p, MED2_LIST)}</div>
</section>
<section class="section">
  <div class="wrap two-col">
    <div class="prose">
      <p class="eyebrow">Why we exist</p>
      <h2>Prices you can compare like for like</h2>
      <p>One clinic's "from €1,800" implant is the screw on its own. Another's €3,200 includes the crown. Bonding is priced per tooth, veneers per tooth, aligners per arch or per case. It is hard to compare.</p>
      <p>We set out what each treatment usually includes, what pushes the price up, and what to ask at a consultation. When you want to go further, we pass your answers to one clinic we have checked: registered with the Dental Council, transparent about fees, and offering a proper examination before any quote.</p>
      <p>We are a new, independent Irish service. We will not publish testimonials or ratings until real patients give them.</p>
    </div>
    <figure class="figure"><img src="${p}images/natural-smile.jpg" alt="A woman smiling naturally outdoors beside a stone wall on an overcast Irish day" width="1152" height="864" loading="lazy"></figure>
  </div>
</section>
<section class="section section-alt">
  <div class="wrap">
    <h2>Treatment guides</h2>
    <div class="cards">
      <a class="card" href="${p}composite-bonding/"><em class="card-price">€175–€350 <small>per tooth</small></em><strong>Composite bonding</strong><span>Cost per tooth, bonding vs veneers, how long it lasts.</span><b class="card-go">Read the guide →</b></a>
      <a class="card" href="${p}dental-implants/"><em class="card-price">€3,000–€3,500 <small>single implant</small></em><strong>Dental implants</strong><span>Single implants, All-on-4, the staged timeline, Med 2.</span><b class="card-go">Read the guide →</b></a>
      <a class="card" href="${p}invisalign/"><em class="card-price">€2,500–€4,500 <small>per case</small></em><strong>Invisalign</strong><span>Clear aligner prices, treatment tiers, payment plans.</span><b class="card-go">Read the guide →</b></a>
      <a class="card" href="${p}veneers/"><em class="card-price">€650–€1,200 <small>per tooth</small></em><strong>Veneers</strong><span>Porcelain vs composite, cost per tooth, durability.</span><b class="card-go">Read the guide →</b></a>
      <a class="card" href="${p}dublin/"><em class="card-price">Dublin <small>North · South · City</small></em><strong>Dublin clinics</strong><span>Dublin price ranges and one-clinic consultation matching.</span><b class="card-go">See Dublin →</b></a>
      <a class="card" href="${p}cork/"><em class="card-price">Cork <small>City &amp; County</small></em><strong>Cork clinics</strong><span>Cork price ranges and one-clinic consultation matching.</span><b class="card-go">See Cork →</b></a>
    </div>
  </div>
</section>
${faqSection(homeFaqs)}
${ctaBand()}
${sources()}
`,
};

const bondingFaqs: Faq[] = [
  { q: "How much does composite bonding cost in Ireland?", a: "Typically €175 to €350 per tooth for full bonding, and €150 to €300 per tooth for edge bonding. Six upper front teeth usually come to about €1,050 to €2,100. A consultation is often €50 to €65, and free at some clinics." },
  { q: "How long does composite bonding last?", a: "Usually around five to eight years, sometimes longer with good care. Composite can chip and stain over time, and edges may need polishing or repair. Porcelain veneers generally last longer." },
  { q: "Is composite bonding cheaper than veneers?", a: "Yes. Composite costs roughly a quarter to a third of porcelain per tooth (€175–€350 against €650–€1,200), is usually done in one visit, and normally needs little or no drilling of the natural tooth." },
  { q: "Can I get tax relief on composite bonding?", a: "Composite bonding is usually treated as cosmetic. Revenue's Form Med 2 lists veneers and etched fillings but excludes ordinary fillings, so whether any part of your treatment can be certified is a decision for your dentist. Do not assume relief." },
  { q: "Does composite bonding damage your teeth?", a: "Bonding is usually additive: composite is built onto the tooth surface, with little or no enamel removed. Your dentist will explain what preparation, if any, your case needs." },
  { q: "Can bonded teeth be whitened?", a: "Composite does not whiten. If you want brighter teeth, whitening is normally done first and the composite is then matched to the new shade. A dentist's take-home whitening kit is typically about €295 to €390." },
];
const bonding: PageDef = {
  path: "composite-bonding/",
  title: "Composite Bonding Ireland: Cost Per Tooth 2026 (€175–€350) | DentalQuotes.ie",
  description:
    "Composite bonding in Ireland costs about €175–€350 per tooth in 2026. See full-smile prices, what is included, bonding vs veneers, how long it lasts, then get matched with one vetted clinic.",
  crumbs: [{ name: "Home", path: "" }, { name: "Composite bonding", path: "composite-bonding/" }],
  faqs: bondingFaqs,
  body: (p) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      ${crumbs(p, bonding.crumbs)}
      <p class="eyebrow">Composite bonding Ireland · 2026 guide</p>
      <h1>Composite bonding in Ireland: what it costs and what you get</h1>
      <p class="lede">Composite bonding typically costs <strong>€175 to €350 per tooth</strong> in Ireland. Most smile makeovers cover four to six upper front teeth, so a full result usually lands between <strong>€1,050 and €2,100</strong>.</p>
      ${priceStat({ figure: "€175–€350", unit: "per tooth", detail: "Six upper front teeth usually <strong>€1,050–€2,100</strong>. Edge bonding €150–€300 a tooth. No VAT.", med2: "Usually cosmetic: ask about Med 2", kind: "cosmetic" })}
      <ul class="facts">
        <li>Usually one visit, little or no drilling</li>
        <li>Lasts around five to eight years with care</li>
        <li>Consultation often €50–€65, free at some clinics</li>
      </ul>
    </div>
    ${quiz(p, { treatment: "bonding", heading: "Get matched for composite bonding" })}
  </div>
</section>
${estimator("bonding", "Estimate your composite bonding cost")}
<section class="section">
  <div class="wrap">
    <h2>Composite bonding cost per tooth and per smile</h2>
    ${table(
      ["How many teeth", "Full bonding", "Edge bonding", "Typical reason"],
      [
        ["1 tooth", "€175–€350", "€150–€300", "A chip or worn corner"],
        ["2 teeth", "€350–€700", "€300–€600", "A gap between the front teeth"],
        ["4 teeth", "€700–€1,400", "€600–€1,200", "Shape and small gaps in the middle four"],
        ["6 teeth", "€1,050–€2,100", "€900–€1,800", "The upper teeth that show when you smile"],
        ["8 teeth", "€1,400–€2,800", "€1,200–€2,400", "A wide smile, out to the premolars"],
      ],
      "Regional ranges per tooth: Dublin €180–€325, Cork €150–€350, Galway €250–€350, Limerick €175–€300. There is no VAT on dental treatment.",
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
        <li><strong>Consultation:</strong> often €50–€65, sometimes deducted if you go ahead</li>
        <li><strong>Whitening first:</strong> about €295–€390 for a dentist's take-home kit, because composite does not whiten afterwards</li>
        <li><strong>Night guard:</strong> €150–€350 if you grind your teeth</li>
        <li><strong>Repairs and polishing</strong> over the years</li>
      </ul>
    </div>
    <figure class="figure"><img src="${p}images/treatment-plan.jpg" alt="A dentist holding a shade guide and a clear aligner over a printed treatment plan" width="1152" height="864" loading="lazy"></figure>
  </div>
</section>
<section class="section">
  <div class="wrap narrow prose">
    <h2>Composite bonding vs veneers</h2>
    ${table(
      ["", "Composite bonding", "Porcelain veneers"],
      [
        ["Price per tooth", "€175–€350", "€650–€1,200"],
        ["Visits", "Usually one", "Two or more (lab-made)"],
        ["Tooth preparation", "Little or none", "A thin layer of enamel is usually removed"],
        ["Typical lifespan", "Around 5–8 years", "Around 12–15+ years"],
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
${faqSection(bondingFaqs, "Composite bonding questions")}
${ctaBand("Tell us how many teeth you want to change and we will match you with one vetted bonding clinic near you.")}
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
  title: "Dental Implants Cost Ireland 2026: Single & All-on-4 Prices | DentalQuotes.ie",
  description:
    "Dental implants in Ireland: about €3,000–€3,500 for a single implant with crown and €12,000–€18,000 per arch for All-on-4 (2026). Staged timeline, Med 2 tax relief explained, and one vetted clinic match.",
  crumbs: [{ name: "Home", path: "" }, { name: "Dental implants", path: "dental-implants/" }],
  faqs: implantFaqs,
  body: (p) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      ${crumbs(p, implants.crumbs)}
      <p class="eyebrow">Dental implants Ireland · 2026 cost guide</p>
      <h1>Dental implants in Ireland: real costs, from one tooth to a full arch</h1>
      <p class="lede">A single implant with its abutment and crown typically costs <strong>€3,000 to €3,500</strong> at Irish clinics that publish itemised prices. A fixed full arch on four implants (All-on-4) is commonly <strong>€12,000 to €18,000 per arch</strong>.</p>
      ${priceStat({ figure: "€3,000–€3,500", unit: "single implant + crown", detail: "Itemised all-in price. \"From €1,800\" is usually placement only. All-on-4 <strong>€12,000–€18,000 per arch</strong>.", med2: "Med 2: depends on the case", kind: "depends" })}
      <ul class="facts">
        <li>Ask whether "from" prices include the crown</li>
        <li>Grafting, if needed, is usually extra</li>
        <li>Med 2 relief depends on what your dentist certifies</li>
      </ul>
    </div>
    ${quiz(p, { treatment: "implants", heading: "Get matched for dental implants" })}
  </div>
</section>
${estimator("implants", "Estimate your implant cost")}
<section class="section">
  <div class="wrap">
    <h2>Dental implant costs in Ireland (2026)</h2>
    ${table(
      ["Treatment", "Typical price", "Notes"],
      [
        ["Single implant, all-in", "€3,000–€3,500", "Implant, abutment and crown. Dublin quotes range from about €1,800 (placement only) to €5,500 for complex cases."],
        ["Implant placement only", "From about €1,650–€1,800", "The abutment and crown are charged separately, often €1,350+ for the crown."],
        ["Bone graft", "€500–€1,500", "Only if the bone has shrunk. Confirmed after a 3D (CBCT) scan."],
        ["Sinus lift", "€800–€2,500", "Sometimes needed for upper back teeth."],
        ["Full arch on 4 implants (All-on-4)", "€12,000–€18,000 per arch", "Fixed teeth on four implants. Both arches quoted individually."],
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
${faqSection(implantFaqs, "Dental implant questions")}
${ctaBand("Tell us how many teeth you need to replace and we will match you with one vetted implant clinic near you.")}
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
  title: "Invisalign Cost Ireland 2026: Clear Aligner Prices & Med 2 Relief | DentalQuotes.ie",
  description:
    "Invisalign and clear aligners in Ireland typically cost €2,500–€4,500 in 2026. Treatment tiers, per-arch pricing, payment plans and 20% Med 2 tax relief explained, plus one vetted clinic match.",
  crumbs: [{ name: "Home", path: "" }, { name: "Invisalign & clear aligners", path: "invisalign/" }],
  faqs: alignerFaqs,
  body: (p) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      ${crumbs(p, aligners.crumbs)}
      <p class="eyebrow">Invisalign Ireland · 2026 cost guide</p>
      <h1>Invisalign and clear aligners in Ireland: costs, plans and tax relief</h1>
      <p class="lede">Invisalign typically costs <strong>€2,500 to €4,500</strong> in Ireland, depending on how much your teeth need to move. Orthodontic treatment is listed on Revenue's Form Med 2, so <strong>20% tax relief</strong> usually brings the real cost down.</p>
      ${priceStat({ figure: "€2,500–€4,500", unit: "per case", detail: "Some clinics price per arch (€2,500–€3,500). Ask which retainers and refinements are included.", med2: "Med 2: orthodontic, 20% relief", kind: "yes" })}
      <ul class="facts">
        <li>Many clinics offer monthly payment plans</li>
        <li>Often 6–18 months of treatment</li>
        <li>Retainers keep the result: check what they cost</li>
      </ul>
    </div>
    ${quiz(p, { treatment: "aligners", heading: "Get matched for Invisalign" })}
  </div>
</section>
${estimator("aligners", "Estimate your Invisalign cost")}
<section class="section">
  <div class="wrap">
    <h2>Invisalign and clear aligner prices in Ireland (2026)</h2>
    ${table(
      ["Option", "Typical price", "What drives the price"],
      [
        ["Clear aligners, typical range", "€2,500–€4,500", "How much movement is needed and how many aligners."],
        ["Per-arch pricing (specialist)", "€2,500–€3,500 per arch", "One arch or both, and case complexity."],
        ["Specialist orthodontic consultation", "Free–€150", "Some include digital scans and a written plan."],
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
${faqSection(alignerFaqs, "Invisalign questions")}
${ctaBand("Tell us what you would like to straighten and we will match you with one vetted aligner provider near you.")}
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
  title: "Veneers Ireland 2026: Porcelain vs Composite Cost Per Tooth | DentalQuotes.ie",
  description:
    "Veneers in Ireland cost about €650–€1,200 per tooth for porcelain and €250–€420 for composite in 2026. Compare durability, full-smile prices and Med 2 relief, then get matched with one vetted clinic.",
  crumbs: [{ name: "Home", path: "" }, { name: "Veneers", path: "veneers/" }],
  faqs: veneerFaqs,
  body: (p) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      ${crumbs(p, veneers.crumbs)}
      <p class="eyebrow">Veneers Ireland · 2026 cost guide</p>
      <h1>Veneers in Ireland: porcelain vs composite, and what each really costs</h1>
      <p class="lede">Porcelain veneers typically cost <strong>€650 to €1,200 per tooth</strong> in Ireland; composite veneers about <strong>€250 to €420</strong>. Porcelain lasts longer and resists staining; composite is cheaper, quicker and easier to repair.</p>
      ${priceStat({ figure: "€650–€1,200", unit: "porcelain, per tooth", detail: "E.max €750–€1,050. Composite veneers <strong>€250–€420</strong> a tooth. No VAT.", med2: "Med 2: veneers are listed", kind: "yes" })}
      <ul class="facts">
        <li>Most smiles involve four to eight upper teeth</li>
        <li>Porcelain: two or more visits, lab-made</li>
        <li>Veneers are listed on Revenue's Form Med 2</li>
      </ul>
    </div>
    ${quiz(p, { treatment: "veneers", heading: "Get matched for veneers" })}
  </div>
</section>
${estimator("veneers", "Estimate your veneers cost")}
<section class="section">
  <div class="wrap">
    <h2>Veneer costs in Ireland (2026)</h2>
    ${table(
      ["Number of teeth", "Composite veneers", "Porcelain / E.max veneers"],
      [
        ["1 tooth", "€250–€420", "€650–€1,200"],
        ["4 upper front teeth", "€950–€1,600", "€2,500–€4,800"],
        ["6 upper front teeth", "€1,450–€2,350", "€3,750–€7,200"],
        ["8 upper teeth", "€1,850–€3,050", "€4,900–€9,600"],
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
        ["Price per tooth", "€250–€420", "€650–€1,200"],
        ["Made", "Sculpted in the chair, usually one visit", "In a dental laboratory, fitted at a later visit"],
        ["Typical lifespan", "Around 5–8 years", "Around 12–15+ years"],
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
${faqSection(veneerFaqs, "Veneer questions")}
${ctaBand("Tell us how many teeth you are thinking about and we will match you with one vetted cosmetic clinic near you.")}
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
  title: "Private Dental Price Guide Ireland 2026 + Med 2 Tax Relief Calculator | DentalQuotes.ie",
  description:
    "2026 Ireland private dental price guide: composite bonding, dental implants, All-on-4, Invisalign and veneers side by side, with payment options and a Med 2 20% tax relief calculator.",
  crumbs: [{ name: "Home", path: "" }, { name: "2026 price guide", path: "costs/" }],
  faqs: costFaqs,
  body: (p) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      ${crumbs(p, costs.crumbs)}
      <p class="eyebrow">2026 Ireland private dental price guide</p>
      <h1>What private dental treatment costs in Ireland in 2026</h1>
      <p class="lede">Composite bonding, dental implants, All-on-4, Invisalign and veneers side by side: typical prices, what is included, what drives the cost up, and how much Med 2 tax relief takes off.</p>
      <ul class="facts">
        <li>No VAT on dental treatment</li>
        <li>20% Med 2 relief on qualifying non-routine treatment</li>
        <li>Always compare what a quote includes</li>
      </ul>
      ${treatmentTiles("Get matched for a treatment")}
    </div>
    ${quiz(p)}
  </div>
</section>
<section class="section">
  <div class="wrap">
    <h2>All four treatments side by side</h2>
    ${table(
      ["Treatment", "Typical 2026 price", "Typical lifespan", "Visits", "On Form Med 2?"],
      [
        [`<a href="${p}composite-bonding/">Composite bonding</a>`, "€175–€350 per tooth", "Around 5–8 years", "Usually one", "Usually cosmetic; ask your dentist"],
        [`<a href="${p}dental-implants/">Single implant + crown</a>`, "€3,000–€3,500", "Many years with care", "Several, over months", "Crowns listed; implants in specific cases"],
        [`<a href="${p}dental-implants/#full-arch">All-on-4 full arch</a>`, "€12,000–€18,000 per arch", "Many years with care", "Several, over months", "Depends on the case"],
        [`<a href="${p}invisalign/">Invisalign / clear aligners</a>`, "€2,500–€4,500", "Lasting with retainers", "Reviews over 6–18 months", "Yes, orthodontic treatment"],
        [`<a href="${p}veneers/">Porcelain veneers</a>`, "€650–€1,200 per tooth", "Around 12–15+ years", "Two or more", "Yes, veneers are listed"],
        [`<a href="${p}veneers/">Composite veneers</a>`, "€250–€420 per tooth", "Around 5–8 years", "Usually one", "Ask your dentist"],
      ],
      "Typical ranges from published Dublin and Cork clinic price pages, checked " + updated + ". Not a quote.",
    )}
    <h3>Common extras</h3>
    ${table(
      ["Item", "Typical price"],
      [
        ["Cosmetic or implant consultation", "Free–€150"],
        ["Bone graft (implants)", "€500–€1,500"],
        ["Sinus lift (implants)", "€800–€2,500"],
        ["Take-home whitening kit (before bonding)", "€295–€390"],
        ["Night guard", "€150–€350"],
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
${faqSection(costFaqs, "Price and payment questions")}
${ctaBand()}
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
  title: "Dental Implants Dublin & Cosmetic Dentist Costs 2026 | DentalQuotes.ie",
  description:
    "Dental implants, composite bonding, Invisalign and veneers in Dublin: 2026 price ranges and free matching with one vetted, Dental Council-registered clinic in South Dublin, North Dublin or the City Centre.",
  crumbs: [{ name: "Home", path: "" }, { name: "Dublin", path: "dublin/" }],
  faqs: dublinFaqs,
  body: (p) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      ${crumbs(p, dublin.crumbs)}
      <p class="eyebrow">Dublin consultation matching</p>
      <h1>Dental implants and cosmetic dentistry in Dublin: prices and one vetted clinic</h1>
      <p class="lede">Find out what implants, composite bonding, Invisalign and veneers typically cost in Dublin, then get introduced to <strong>one</strong> Dental Council&#8209;registered clinic covering your side of the city.</p>
      <ul class="facts">
        <li>South Dublin, North Dublin and City Centre</li>
        <li>One clinic per enquiry, free for patients</li>
        <li>Prices from published Dublin clinic price lists</li>
      </ul>
      ${locationPills([{ id: "dublin-south", name: "South Dublin" }, { id: "dublin-north", name: "North Dublin" }, { id: "dublin-city", name: "City Centre" }], "Your side of Dublin")}
      ${treatmentTiles()}
    </div>
    ${quiz(p, { location: "dublin-city", heading: "Get matched with a Dublin clinic" })}
  </div>
</section>
<section class="section">
  <div class="wrap">
    <h2>Dublin price ranges (2026)</h2>
    ${table(
      ["Treatment", "Typical Dublin price", "Notes"],
      [
        [`<a href="${p}dental-implants/">Single dental implant</a>`, "€3,000–€3,500 all-in", "From ~€1,800 placement-only to ~€5,500 complex"],
        [`<a href="${p}dental-implants/#full-arch">All-on-4 full arch</a>`, "€12,000–€18,000 per arch", "Both arches quoted individually"],
        [`<a href="${p}composite-bonding/">Composite bonding</a>`, "€180–€325 per tooth", "~€1,080–€1,950 for six teeth"],
        [`<a href="${p}invisalign/">Invisalign</a>`, "€2,500–€3,500 per arch", "Specialist consultations from free to ~€150"],
        [`<a href="${p}veneers/">Porcelain veneers</a>`, "€650–€1,200 per tooth", "Feldspathic porcelain at the top of the range"],
      ],
      "Typical ranges from published Dublin clinic prices, checked " + updated + ".",
    )}
  </div>
</section>
<section class="section section-alt">
  <div class="wrap">
    <h2>Where we match in Dublin</h2>
    <div class="cards">
      <div class="card"><strong>South Dublin</strong><span>Dún Laoghaire, Blackrock, Stillorgan, Dundrum, Sandyford, Rathfarnham, Terenure, Tallaght, Lucan and nearby.</span></div>
      <div class="card"><strong>North Dublin</strong><span>Swords, Malahide, Portmarnock, Howth, Clontarf, Santry, Finglas, Blanchardstown and nearby.</span></div>
      <div class="card"><strong>City Centre</strong><span>Dublin 1, 2, 4, 6, 7 and 8, including the Docklands, Ranelagh and Rathmines.</span></div>
    </div>
    ${howMatching}
  </div>
</section>
<section class="section"><div class="wrap narrow">${med2Box(p, MED2_LIST)}</div></section>
${faqSection(dublinFaqs, "Dublin questions")}
${ctaBand("Tell us where in Dublin you are and what you need, and we will introduce you to one vetted clinic.")}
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
  title: "Dental Implants Cork & Cosmetic Dentist Costs 2026 | DentalQuotes.ie",
  description:
    "Dental implants, composite bonding, Invisalign and veneers in Cork: 2026 price ranges for Cork City and County, and free matching with one vetted, Dental Council-registered clinic.",
  crumbs: [{ name: "Home", path: "" }, { name: "Cork", path: "cork/" }],
  faqs: corkFaqs,
  body: (p) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      ${crumbs(p, cork.crumbs)}
      <p class="eyebrow">Cork consultation matching</p>
      <h1>Dental implants and cosmetic dentistry in Cork: prices and one vetted clinic</h1>
      <p class="lede">Typical Cork prices for implants, composite bonding, Invisalign and veneers, and a free introduction to <strong>one</strong> Dental Council&#8209;registered clinic in Cork City or County.</p>
      <ul class="facts">
        <li>Cork City and County</li>
        <li>One clinic per enquiry, free for patients</li>
        <li>Irish clinics only</li>
      </ul>
      ${treatmentTiles()}
    </div>
    ${quiz(p, { location: "cork", heading: "Get matched with a Cork clinic" })}
  </div>
</section>
<section class="section">
  <div class="wrap">
    <h2>Cork price ranges (2026)</h2>
    ${table(
      ["Treatment", "Typical Cork price", "Notes"],
      [
        [`<a href="${p}composite-bonding/">Composite bonding</a>`, "€150–€350 per tooth", "~€900–€2,100 for six teeth"],
        [`<a href="${p}invisalign/">Invisalign</a>`, "€2,500–€4,500", "Payment plans widely offered"],
        [`<a href="${p}veneers/">Veneers</a>`, "Composite €250–€420; porcelain €650–€950; E.max €750–€1,050 per tooth", "Six porcelain/E.max teeth ~€3,750–€6,000"],
        [`<a href="${p}dental-implants/">Single dental implant</a>`, "Ask for an all-in quote", "Nationally, itemised all-in prices are typically €3,000–€3,500"],
        [`<a href="${p}dental-implants/#full-arch">All-on-4 full arch</a>`, "Quoted after a scan", "Nationally commonly €12,000–€18,000 per arch"],
      ],
      "Typical ranges from published Cork clinic prices, with national ranges where few Cork clinics publish, checked " + updated + ".",
    )}
  </div>
</section>
<section class="section section-alt">
  <div class="wrap">
    <h2>Where we match in Cork</h2>
    <div class="cards">
      <div class="card"><strong>Cork City</strong><span>City Centre, Douglas, Blackrock, Ballincollig, Bishopstown, Wilton, Mayfield and Glanmire.</span></div>
      <div class="card"><strong>East Cork</strong><span>Cobh, Carrigtwohill, Midleton, Youghal and nearby.</span></div>
      <div class="card"><strong>North, South &amp; West Cork</strong><span>Mallow, Fermoy, Carrigaline, Kinsale, Bandon, Clonakilty, Skibbereen and nearby.</span></div>
    </div>
    ${howMatching}
  </div>
</section>
<section class="section"><div class="wrap narrow">${med2Box(p, MED2_LIST)}</div></section>
${faqSection(corkFaqs, "Cork questions")}
${ctaBand("Tell us where in Cork you are and what you need, and we will introduce you to one vetted clinic.")}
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
    body: () => `<section class="section"><div class="wrap narrow prose"><h1>Page not found</h1><p>That page does not exist. Try the <a href="/">homepage</a>, the <a href="/costs/">2026 price guide</a>, or one of the treatment guides: <a href="/composite-bonding/">composite bonding</a>, <a href="/dental-implants/">dental implants</a>, <a href="/invisalign/">Invisalign</a>, <a href="/veneers/">veneers</a>.</p></div></section>`,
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
  .map((page) => `  <url><loc>${site}/${page.path}</loc><lastmod>2026-12-31</lastmod><changefreq>${page.path === "privacy/" ? "yearly" : "monthly"}</changefreq><priority>${page.path === "" ? "1.0" : page.path === "privacy/" ? "0.3" : "0.8"}</priority></url>`)
  .join("\n")}
</urlset>
`,
);

await write(
  join(dist, "llms.txt"),
  `# DentalQuotes.ie

> DentalQuotes.ie is an independent Irish guide to private dental treatment costs (composite bonding, dental implants including All-on-4, Invisalign and clear aligners, and veneers) and a free patient-matching service. Each enquiry is matched with one vetted, Dental Council of Ireland-registered clinic in the patient's area, never a list. It is free for patients and funded by flat clinic marketing fees, never commissions on treatment. It does not arrange treatment abroad.

## Key facts (Ireland, 2026; typical ranges from published clinic price lists, not quotes)

- Composite bonding: €175–€350 per tooth (edge bonding €150–€300); six front teeth €1,050–€2,100. Dublin €180–€325, Cork €150–€350 per tooth. Lasts around 5–8 years.
- Single dental implant with abutment and crown: €3,000–€3,500 at clinics publishing itemised prices; "from €1,800" quotes are usually placement only; complex cases up to about €5,500. Bone graft €500–€1,500; sinus lift €800–€2,500.
- All-on-4 / full-arch implants: €12,000–€18,000 per arch.
- Invisalign / clear aligners: €2,500–€4,500 overall; specialist per-arch pricing €2,500–€3,500.
- Veneers: porcelain €650–€1,200 per tooth; E.max €750–€1,050; composite €250–€420. Porcelain lasts around 12–15+ years.
- No VAT on dental treatment in Ireland.
- Revenue Form Med 2: income tax relief at the standard rate (20%) on non-routine dental treatment, less any insurer refund, claimable up to four years after the tax year. Med 2 lists crowns, veneers/etched fillings, tip replacing, post and core build-ups, inlays, root canal treatment, periodontal treatment (including implants following periodontal treatment with bone grafting/augmentation), orthodontic treatment (braces and similar, which Irish clinics apply to clear aligners), surgical extraction of impacted wisdom teeth, and bridgework. Extractions, scaling, fillings and dentures are excluded. Source: ${REVENUE_MED2}

## Pages

${pages.map((page) => `- [${page.title.replace(" | DentalQuotes.ie", "")}](${site}/${page.path}): ${page.description}`).join("\n")}
`,
);

console.log(`Wrote ${pages.length} pages + 404, sitemap.xml, llms.txt`);
