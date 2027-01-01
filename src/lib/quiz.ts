export type Option = { id: string; label: string; hint?: string };

export const TREATMENTS: Option[] = [
  { id: "bonding", label: "Composite bonding", hint: "Chips, gaps, uneven edges" },
  { id: "implants", label: "Dental implants (single or multiple)", hint: "Replacing one or a few teeth" },
  { id: "fullarch", label: "Full-arch implants (All-on-4)", hint: "A fixed set of teeth on implants" },
  { id: "aligners", label: "Invisalign & clear aligners", hint: "Straightening without fixed braces" },
  { id: "veneers", label: "Veneers", hint: "Porcelain or composite" },
  { id: "unsure", label: "Not sure yet", hint: "Help me work out the options" },
];

export const SCOPES: Record<string, Option[]> = {
  bonding: [
    { id: "1-2", label: "1 to 2 teeth", hint: "A chip, a worn corner or a small gap" },
    { id: "4-6", label: "4 to 6 front teeth", hint: "Shape and evenness of the smile" },
    { id: "8+", label: "8 or more teeth", hint: "A wide smile makeover" },
    { id: "unsure", label: "Not sure how many" },
  ],
  implants: [
    { id: "1", label: "One missing tooth" },
    { id: "2-3", label: "2 to 3 missing teeth" },
    { id: "several", label: "Several teeth, possibly an implant bridge" },
    { id: "unsure", label: "Not sure yet, I need an assessment" },
  ],
  fullarch: [
    { id: "upper", label: "Upper arch" },
    { id: "lower", label: "Lower arch" },
    { id: "both", label: "Both arches" },
    { id: "dentures", label: "I wear dentures and want fixed teeth" },
  ],
  aligners: [
    { id: "minor", label: "Minor crowding or small gaps" },
    { id: "moderate", label: "Moderate crowding or bite problems" },
    { id: "relapse", label: "Teeth moved back after braces" },
    { id: "unsure", label: "Not sure" },
  ],
  veneers: [
    { id: "1-2", label: "1 to 2 teeth" },
    { id: "4-6", label: "4 to 6 teeth" },
    { id: "8-10", label: "8 to 10 teeth (full smile)" },
    { id: "unsure", label: "Not sure how many" },
  ],
  unsure: [
    { id: "chipped", label: "Fix a chipped or worn tooth" },
    { id: "missing", label: "Replace missing teeth" },
    { id: "straighten", label: "Straighten my teeth" },
    { id: "smile", label: "Change the shape or colour of my smile" },
  ],
};

export const LOCATIONS: Option[] = [
  { id: "dublin-south", label: "Dublin South" },
  { id: "dublin-north", label: "Dublin North" },
  { id: "dublin-city", label: "Dublin City" },
  { id: "cork", label: "Cork" },
  { id: "galway", label: "Galway" },
  { id: "limerick", label: "Limerick" },
  { id: "kildare-wicklow-meath", label: "Kildare / Wicklow / Meath" },
  { id: "other", label: "Elsewhere in Ireland" },
];

export const BUDGETS: Option[] = [
  { id: "upfront", label: "Paying upfront" },
  { id: "plan", label: "Interested in a 0% or monthly payment plan" },
  { id: "med2", label: "Want to claim 20% Med 2 tax relief" },
  { id: "compare", label: "Comparing prices first" },
];

export const TIMELINES: Option[] = [
  { id: "now", label: "Ready to book a consultation now", hint: "Within 2 weeks" },
  { id: "soon", label: "Within 1 to 3 months" },
  { id: "research", label: "Just researching costs" },
];

export const CONTACT_METHODS: Option[] = [
  { id: "whatsapp", label: "WhatsApp" },
  { id: "phone", label: "Phone" },
  { id: "email", label: "Email" },
];

export const CONSENT_TEXT =
  "I agree to DentalQuotes.ie matching my enquiry with one vetted Irish dental clinic in my area.";

export type Tier = "Tier A: Ready to Book" | "Tier B: Planning" | "Tier C: Researching";

export function labelFor(options: Option[], id: string): string {
  return options.find((option) => option.id === id)?.label ?? id;
}

export function isTreatment(value: string | undefined): boolean {
  return TREATMENTS.some((option) => option.id === value);
}

export function scoreLead(input: { treatment: string; scope: string; budget: string; timeline: string }): {
  score: number;
  tier: Tier;
} {
  let score = 0;
  score += input.timeline === "now" ? 4 : input.timeline === "soon" ? 2 : 0;
  score += input.budget === "upfront" ? 2 : input.budget === "plan" || input.budget === "med2" ? 1 : 0;
  if (input.treatment === "fullarch" || input.treatment === "implants") score += 1;
  if (["4-6", "8+", "8-10", "2-3", "several", "both", "dentures", "moderate"].includes(input.scope)) score += 1;

  let tier: Tier;
  if (input.timeline === "now" && input.budget !== "compare") tier = "Tier A: Ready to Book";
  else if (input.timeline === "now" || input.timeline === "soon") tier = "Tier B: Planning";
  else tier = "Tier C: Researching";
  return { score, tier };
}

export function normaliseMobile(value: string): string {
  return value.replace(/[\s().-]/g, "");
}

export function validMobile(value: string): boolean {
  return /^(?:\+353|00353|0)8[35679]\d{7}$/.test(normaliseMobile(value));
}

export function validEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function makeReference(): string {
  const time = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.floor(Math.random() * 1296).toString(36).toUpperCase().padStart(2, "0");
  return `DQ-${time}${rand}`;
}
