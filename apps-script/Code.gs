// DentalQuotes.ie — lead logging web app.
// 1. Create a Google Sheet called "DentalQuotes.ie — Leads".
// 2. Extensions → Apps Script, paste this file, save.
// 3. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
// 4. Copy the /exec URL into src/config.ts (LEAD_WEBHOOK_URL), rebuild and redeploy the site.

var NOTIFY_EMAIL = "darraghshiel123@gmail.com";
var SHEET_NAME = "Leads";
var HEADERS = [
  "Timestamp",
  "Reference",
  "Tier",
  "Score",
  "Treatment",
  "Scope",
  "Location",
  "Area / Eircode",
  "Budget & Payment",
  "Timeline",
  "Full Name",
  "Mobile",
  "Email",
  "Preferred Contact",
  "Consent",
  "Page",
  "Source",
  "Status",
  "Matched Clinic",
  "Notes",
  "Lead Type",
  "Ask About Offers / Payment Plans",
  "Guide Consent",
];

function doPost(e) {
  var data = readPayload(e);
  var sheet = getSheet();
  ensureHeader(sheet);

  if (data.leadType === "guide_download") {
    sheet.appendRow([
      new Date(),
      "",
      "",
      "",
      cell(data.treatment),
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      cell(data.email),
      "",
      "",
      cell(data.sourcePage),
      cell(data.source || "dentalquotes.ie"),
      "New",
      "",
      "",
      "guide_download",
      "",
      data.consent ? "Yes — " + cell(data.consentText || "Send me the PDF guide") : "No",
    ]);

    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: "DentalQuotes guide download: " + (data.email || "no email") +
        (data.treatment ? " — " + data.treatment : ""),
      body: [
        "New PDF guide request from dentalquotes.ie",
        "",
        "Lead type: guide_download",
        "Email: " + (data.email || ""),
        "Treatment: " + (data.treatment || "not specified"),
        "Page: " + (data.sourcePage || ""),
        "Consent: " + (data.consent ? "Yes — Send me the PDF guide" : "No"),
        "Submitted: " + (data.submittedAt || new Date().toISOString()),
        "",
        "Guide requests are not passed to clinics.",
      ].join("\n"),
    });

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  }

  sheet.appendRow([
    new Date(),
    cell(data.reference),
    cell(data.tier),
    cell(data.score),
    cell(data.treatment),
    cell(data.scope),
    cell(data.location),
    cell(data.area),
    cell(data.budget),
    cell(data.timeline),
    cell(data.fullName),
    cell(data.phone),
    cell(data.email),
    cell(data.contactMethod),
    data.consent ? "Yes — " + cell(data.consentText) : "No",
    cell(data.page),
    cell(data.source || "dentalquotes.ie"),
    "New",
    "",
    "",
    "quote_request",
    data.askAboutOffers ? "Yes" : "No",
    "",
  ]);

  var tier = data.tier || "Untiered";
  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    subject: "[" + tier + "] DentalQuotes enquiry: " + (data.fullName || "unnamed") + " — " +
      (data.treatment || "treatment n/a") + " — " + (data.location || "location n/a"),
    body: [
      "New enquiry from dentalquotes.ie",
      "",
      "Lead type: quote_request",
      "Tier: " + tier + " (score " + (data.score == null ? "" : data.score) + ")",
      "Reference: " + (data.reference || ""),
      "Treatment: " + (data.treatment || ""),
      "Scope: " + (data.scope || ""),
      "Location: " + (data.location || "") + (data.area ? " (" + data.area + ")" : ""),
      "Budget & payment: " + (data.budget || ""),
      "Timeline: " + (data.timeline || ""),
      "Ask clinic about new-patient offers / payment plans: " + (data.askAboutOffers ? "Yes" : "No"),
      "",
      "Name: " + (data.fullName || ""),
      "Mobile: " + (data.phone || ""),
      "Email: " + (data.email || ""),
      "Preferred contact: " + (data.contactMethod || ""),
      "Consent: " + (data.consent ? "Yes" : "No"),
      "",
      "Page: " + (data.page || ""),
      "Submitted: " + (data.submittedAt || new Date().toISOString()),
    ].join("\n"),
  });

  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, service: "dentalquotes.ie leads" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheet() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  return book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
}

function readPayload(e) {
  if (e && e.postData && e.postData.contents) {
    try {
      return JSON.parse(e.postData.contents);
    } catch (error) {
      // Fall back to form fields when the body is not JSON.
    }
  }
  return (e && e.parameter) || {};
}

function ensureHeader(sheet) {
  if (sheet.getLastRow() > 0) {
    var width = sheet.getLastColumn();
    if (width < HEADERS.length) {
      sheet.getRange(1, width + 1, 1, HEADERS.length - width).setValues([HEADERS.slice(width)]);
      sheet.getRange(1, width + 1, 1, HEADERS.length - width).setFontWeight("bold");
    }
    return;
  }
  sheet.appendRow(HEADERS);
  var header = sheet.getRange(1, 1, 1, HEADERS.length);
  header.setFontWeight("bold");
  header.setBackground("#1D3557");
  header.setFontColor("#F6F4EF");
  sheet.setFrozenRows(1);
}

function cell(value) {
  var text = value == null ? "" : String(value);
  if (/^[=+\-@]/.test(text)) return "'" + text;
  return text;
}
