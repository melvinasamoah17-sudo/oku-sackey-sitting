/**
 * Saves each visitor who signs the gathering site, and each condolence message, into this Google Sheet.
 * Visitors' phone numbers are only given out with the family passcode (admin page).
 * Condolence messages (name, relation, message, date; never phone numbers) are public so the site can show them.
 *
 * Setup (about 5 minutes, see HOW-TO-SETUP.md):
 *  1. Create a new Google Sheet. Extensions > Apps Script. Paste this file in.
 *  2. Change ADMIN_PASSCODE below.
 *  3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 *  4. Copy the web app URL into content.js as saveUrl.
 *
 * To hide a message from the site: type "no" in its "Show" column in the Condolences tab,
 * or press "Hide" on the admin page.
 */
const ADMIN_PASSCODE = "change-me-please";

const SHEETS = {
  visitors: { name: "Visitors", head: ["Signed at", "Name", "Phone", "WhatsApp", "Gathering"], text: "C:D" },
  condolences: { name: "Condolences", head: ["Written at", "Name", "Relation", "Message", "Phone", "Gathering", "Show"], text: "E:E" },
};

function sheet_(which) {
  const s = SHEETS[which], ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(s.name);
  if (!sh) {
    sh = ss.insertSheet(s.name);
    sh.appendRow(s.head);
    sh.setFrozenRows(1);
    sh.getRange(s.text).setNumberFormat("@"); // keep numbers as text
    if (which === "condolences") sh.setColumnWidth(4, 420);
  }
  return sh;
}

const clean_ = (v, max) => String(v == null ? "" : v).replace(/[\r\t]+/g, " ").replace(/\n/g, " ").trim().slice(0, max);
const cleanMsg_ = (v, max) => String(v == null ? "" : v).replace(/\r/g, "").replace(/\t/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, max);
// stop Sheets treating text that starts with = + - @ as a formula
const safe_ = v => (/^[=+\-@]/.test(v) ? "'" + v : v);
const unsafe_ = v => String(v).replace(/^'/, "");
const json_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const iso_ = v => (v instanceof Date ? v.toISOString() : String(v));

function append_(which, row) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try { sheet_(which).appendRow(row); } finally { lock.releaseLock(); }
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const name = clean_(d.name, 80);
    const gathering = safe_(clean_(d.funeral, 120));
    if (d.type === "condolence") {
      const message = cleanMsg_(d.message, 2000);
      if (name.length < 2 || message.length < 3) return json_({ ok: false, error: "missing" });
      const phone = clean_(d.phone, 16).replace(/\D/g, "");
      append_("condolences", [new Date(), safe_(name), safe_(clean_(d.relation, 80)), safe_(message), phone, gathering, "yes"]);
      return json_({ ok: true });
    }
    const phone = clean_(d.phone, 16).replace(/\D/g, "");
    const wa = clean_(d.whatsapp, 16).replace(/\D/g, "");
    if (name.length < 2 || phone.length < 9) return json_({ ok: false, error: "missing" });
    append_("visitors", [new Date(), safe_(name), phone, wa || phone, gathering]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: "bad request" });
  }
}

function condolences_(all) {
  const values = sheet_("condolences").getDataRange().getValues();
  const out = [];
  for (let i = values.length - 1; i >= 1; i--) {      // newest first
    const r = values[i], shown = String(r[6]).trim().toLowerCase() !== "no";
    if (!all && !shown) continue;
    const m = { at: iso_(r[0]), name: unsafe_(r[1]), relation: unsafe_(r[2]), message: unsafe_(r[3]) };
    if (all) { m.row = i + 1; m.phone = String(r[4]); m.show = shown; }
    out.push(m);
  }
  return out;
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  // public: the messages shown on the condolences page (no phone numbers)
  if (p.action === "condolences") return json_({ ok: true, rows: condolences_(false) });

  if (p.key !== ADMIN_PASSCODE) return json_({ ok: false });

  // admin: hide or show one message
  if (p.action === "show" && p.row) {
    const row = Number(p.row);
    const sh = sheet_("condolences");
    if (row >= 2 && row <= sh.getLastRow()) sh.getRange(row, 7).setValue(p.show === "yes" ? "yes" : "no");
    return json_({ ok: true });
  }

  // admin: everything
  const visitors = sheet_("visitors").getDataRange().getValues().slice(1).map(r => ({
    at: iso_(r[0]), name: unsafe_(r[1]), phone: String(r[2]), whatsapp: String(r[3]),
  }));
  return json_({ ok: true, rows: visitors, condolences: condolences_(true) });
}
