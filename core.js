/* Shared by every page: sign-in gate, saving visitors and condolences, top menu. */
{
const B = window.BOOK, PEOPLE = [].concat(B.deceased), D = PEOPLE[0], $ = id => document.getElementById(id);
if (B.look) document.documentElement.dataset.look = B.look;
if (B.background) document.documentElement.dataset.bg = B.background;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nameOf = p => `${p.title ? p.title + " " : ""}${p.name}`;
const names = PEOPLE.map(nameOf);
const fullName = names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names.at(-1) : names[0];
const ids = PEOPLE.map(p => p.name).join(" & ");
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }
};
const KEY = "gathering:" + ids + ":" + B.funeral.heading;   // keeps each gathering's visitors separate
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- pictures and gentle effects ---------- */
const silhouette = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="22" r="12" fill="currentColor"/><path d="M8 60c2-14 12-22 24-22s22 8 24 22z" fill="currentColor"/></svg>`;
const portrait = (p = D) => p.portrait ? `<img src="${esc(p.portrait)}" alt="${esc(nameOf(p))}">`
  : `<div class="ph" style="border:0;height:100%;aspect-ratio:auto"><div class="none">${silhouette}<span>Portrait to come</span></div></div>`;
const candle = `<div class="candle" aria-hidden="true"><i class="glow"></i><i class="flame"></i><i class="wick"></i><i class="wax"></i></div>`;
const motes = () => calm ? "" : `<div class="motes" aria-hidden="true">${Array.from({ length: 12 }, (_, k) =>
  `<i style="left:${(k * 83) % 100}%;animation-delay:-${(k * 1.7).toFixed(1)}s;animation-duration:${14 + (k % 5) * 3}s"></i>`).join("")}</div>
  <div class="petals" aria-hidden="true">${Array.from({ length: 9 }, (_, k) =>
  `<i style="left:${(k * 37 + 5) % 100}%;--s:${.7 + (k % 3) * .25};animation-delay:-${(k * 2.9).toFixed(1)}s;animation-duration:${17 + (k % 4) * 4}s"><b></b></i>`).join("")}</div>`;
const lifespan = (p = D) => [p.born, p.died].filter(Boolean).map(s => esc(s).replace(/ /g, "&nbsp;")).join(" <b>·</b> ");
const lifeLines = p => `${lifespan(p) ? `<p class="dates">${lifespan(p)}</p>` : ""}
  ${p.age ? `<p class="age">Age ${esc(p.age)}</p>` : ""}${p.words ? `<p class="words">${esc(p.words)}</p>` : ""}`;
// portrait(s), names and dates: one person large, several side by side
const memorial = () => PEOPLE.length === 1
  ? `<div class="oval">${portrait()}</div>${candle}<p class="kicker">${esc(B.funeral.heading)}</p><h1>${esc(fullName)}</h1>
    ${D.alsoKnownAs ? `<p class="aka">“${esc(D.alsoKnownAs)}”</p>` : ""}${lifeLines(D)}`
  : `${candle}<p class="kicker">${esc(B.funeral.subheading || "In loving memory")}</p><h1>${esc(B.funeral.heading)}</h1>
    <div class="pair">${PEOPLE.map(p => `<figure class="person"><div class="oval">${portrait(p)}</div>
      <h2>${esc(nameOf(p))}</h2>${lifeLines(p)}</figure>`).join("")}</div>`;

/* ---------- sign-in gate ---------- */
$("gate").innerHTML = `<div class="weave"></div>${motes()}<div class="gate-in">
  <div class="memorial">${memorial()}
    <p class="event">${esc([B.funeral.dates, B.funeral.venue].filter(Boolean).join(" · "))}</p></div>
  <form class="card" id="reg" novalidate>
    <h2>${esc(B.gateTitle || "Sign the guest book")}</h2><p class="lead">${esc(B.welcome)}</p>
    <div class="field"><label for="f-name">Your full name</label><input type="text" id="f-name" autocomplete="name" maxlength="80"></div>
    <div class="field"><label for="f-phone">Phone number</label><input type="tel" id="f-phone" autocomplete="tel" inputmode="tel" placeholder="e.g. 024 123 4567" maxlength="20"></div>
    <label class="check"><input type="checkbox" id="f-same" checked> My WhatsApp number is the same</label>
    <div class="field hidden" id="wa-wrap"><label for="f-wa">WhatsApp number</label><input type="tel" id="f-wa" inputmode="tel" placeholder="e.g. 020 765 4321" maxlength="20"></div>
    <p class="err" id="f-err" role="alert"></p>
    <button class="btn wide" type="submit" id="f-go">${esc(B.gateButton || "Enter")}</button>
    <p class="privacy">Your name and numbers are kept only by the family, to send you a message of thanks.</p>
  </form></div>
  ${B.sample ? `<p class="sample">Sample content: the family's real details are still to come.</p>` : ""}`;
$("f-same").onchange = e => $("wa-wrap").classList.toggle("hidden", e.target.checked);

// Ghana-friendly: 024 123 4567 / +233 24 123 4567 / 233241234567 all become 233241234567
function normalise(raw) {
  let d = String(raw).replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.startsWith("00")) d = d.slice(2);
  if (/^0\d{9}$/.test(d)) return "233" + d.slice(1);
  if (/^[2-5]\d{8}$/.test(d)) return "233" + d;
  if (/^\d{9,15}$/.test(d)) return d;
  return null;
}
async function send(rec) {
  if (!B.saveUrl) {                       // preview mode: keep on this device only
    const k = KEY + (rec.type === "condolence" ? ":demo-msgs" : ":demo");
    store.set(k, [...store.get(k, []), rec]);
    return true;
  }
  const body = JSON.stringify(rec);
  try { const r = await fetch(B.saveUrl, { method: "POST", body }); return r.ok || r.type === "opaque" }
  catch {
    try { await fetch(B.saveUrl, { method: "POST", body, mode: "no-cors" }); return true }
    catch { return false }
  }
}
const queue = rec => store.set(KEY + ":pending", [...store.get(KEY + ":pending", []), rec]);
// anything that failed to send last time (e.g. no data) is retried on the next visit
(async () => {
  const pending = store.get(KEY + ":pending", []);
  if (!pending.length) return;
  const left = [];
  for (const r of pending) if (!(await send(r))) left.push(r);
  store.set(KEY + ":pending", left);
})();

let opener = () => {};
function open(first) {
  const show = () => {
    $("gate").classList.add("hidden");
    $("reader").classList.remove("hidden");
    $("reader").classList.add("arrive");
    opener(first);
  };
  if (first && !calm) { $("gate").classList.add("leaving"); setTimeout(show, 550); }
  else show();
}
$("reg").addEventListener("submit", async e => {
  e.preventDefault();
  const name = $("f-name").value.trim().replace(/\s+/g, " ");
  const phone = normalise($("f-phone").value);
  const wa = normalise($("f-same").checked ? $("f-phone").value : $("f-wa").value);
  const err = m => { $("f-err").textContent = m; };
  if (name.length < 2) return err("Please enter your name."), $("f-name").focus();
  if (!phone) return err("Please enter a valid phone number, e.g. 024 123 4567."), $("f-phone").focus();
  if (!wa) return err("Please enter a valid WhatsApp number."), $("f-wa").focus();
  err("");
  window.Music?.begin();   // music may only start from a tap, so start it here
  $("f-go").disabled = true; $("f-go").textContent = "Opening…";
  const rec = { type: "visitor", name, phone, whatsapp: wa, at: new Date().toISOString(), funeral: `${ids} (${B.funeral.heading})` };
  if (!(await send(rec))) queue(rec);
  store.set(KEY + ":visitor", { name, phone });
  open(true);
});

/* ---------- top bar with the two pages ---------- */
const here = location.pathname.split("/").pop() || "index.html";
const PAGES = [["index.html", "The gathering"], ["condolences.html", "Condolences"]];
if ($("top")) $("top").innerHTML = `<div class="weave"></div><div class="top"><span class="who">${esc(fullName)}</span>
  <nav class="tabs" aria-label="Pages">${PAGES.map(([href, label]) =>
    `<a href="${href}"${(here === href || (here === "" && href === "index.html")) ? ` aria-current="page"` : ""}>${label}</a>`).join("")}</nav></div>`;

/* ---------- condolence messages (newest first) ---------- */
async function messages() {
  if (!B.saveUrl) return [...store.get(KEY + ":demo-msgs", []), ...(B.condolences?.samples || [])]
    .sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const r = await fetch(`${B.saveUrl}?action=condolences`);
  const j = await r.json();
  return j.ok ? j.rows : [];
}
const when = s => { const d = new Date(s); return isNaN(d) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) };
const msgCard = (m, cls = "") => `<article class="msg ${cls}"><p>${esc(m.message)}</p>
  <footer><span><b>${esc(m.name)}</b>${m.relation ? `, ${esc(m.relation)}` : ""}</span><time>${esc(when(m.at))}</time></footer></article>`;

window.Core = {
  messages, msgCard,
  B, D, PEOPLE, $, esc, fullName, nameOf, memorial, store, KEY, portrait, candle, motes, calm, lifespan, send, queue,
  visitor: () => store.get(KEY + ":visitor", null),
  // each page calls this with its own "show the content" function
  start(fn) { opener = fn; if (store.get(KEY + ":visitor", null)) open(false); },
};
}
