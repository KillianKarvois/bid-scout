// Bid Scout website: draws the pages and remembers each visitor's saved jobs and skills.
{
const S = globalThis.Scout, F = globalThis.Find, $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const count = (n, w) => n.toLocaleString("en-US") + " " + w + (n === 1 ? "" : "s");
const mem = {
  get(k) { try { return JSON.parse(localStorage.getItem("bidscout." + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem("bidscout." + k, JSON.stringify(v)); return true; } catch { return false; } },
};
let toastT, undos = [], after = null;    // after: where focus goes once the message closes
function closeToast() { clearTimeout(toastT); const had = $("toast").contains(document.activeElement); $("toast").hidden = true; undos = []; if (had) after?.()?.focus({ preventScroll: true }); }
function toast(text, undo, back) {
  if (undo) undos.push(undo); else undos = [];
  after = back || null;
  $("toast").innerHTML = `<span>${esc(text)}</span>${undo ? `<button type="button" id="undo">Undo${undos.length > 1 ? " (" + undos.length + ")" : ""}</button>` : ""}`;
  $("toast").hidden = false; clearTimeout(toastT);
  toastT = setTimeout(function wait() { if ($("toast").contains(document.activeElement)) toastT = setTimeout(wait, 4000); else closeToast(); }, undo ? 10000 : 3500);
  if (undo) $("undo").onclick = () => { const f = undos.pop(); f(); if (undos.length) { $("undo").textContent = undos.length > 1 ? "Undo (" + undos.length + ")" : "Undo"; $("undo").focus(); } else closeToast(); };
}
$("toast").addEventListener("keydown", (e) => { if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); closeToast(); } });

// ---------- Pictures: one small scene for each kind of work ----------
const C = { sky: "#bfe6f7", blue: "#1f6fc4", deep: "#0f3a6b", red: "#e4553f", sun: "#ffcf56", leaf: "#4a9d63", dark: "#2f7348", sand: "#f2d7a4", pink: "#f6b5a4", white: "#fff", grey: "#c5d2dd", brown: "#9a5f3c" };
const R = (x, y, w, h, f, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C[f] || f}" rx="${r}"/>`;
const P = (d, f) => `<path d="${d}" fill="${C[f] || f}"/>`, O = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C[f] || f}"/>`;
const L = (d, s, w = 3) => `<path d="${d}" fill="none" stroke="${C[s] || s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ART = {
  it: R(0, 0, 120, 90, "blue") + O(98, 18, 24, "#3a86d8") + R(26, 20, 68, 44, "deep", 4) + R(30, 24, 60, 36, "white") + L("M37 33h18M37 41h30M43 49h16", "red") + R(74, 32, 10, 18, "sun") + P("M16 66h88l-6 9H22z", "grey") + P("M50 66h20l-2 4H52z", "deep"),
  prof: R(0, 0, 120, 90, "sun") + R(0, 66, 120, 24, "brown") + R(24, 16, 46, 54, "white", 3) + L("M32 28h22M32 37h30M32 46h26", "grey") + R(32, 53, 6, 11, "blue") + R(42, 48, 6, 16, "blue") + R(52, 56, 6, 8, "blue") + P("M84 40h20v22a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6z", "red") + L("M104 46c9 0 9 13 0 13", "red", 4) + L("M90 34c-3-4 3-6 0-11M98 34c-3-4 3-6 0-11", "white", 2.5),
  rd: R(0, 0, 120, 90, "pink") + R(0, 70, 120, 20, "deep") + P("M44 14h20v20l18 34a4 4 0 0 1-4 6H30a4 4 0 0 1-4-6l18-34z", "white") + P("M37.5 48h33l10 19a3 3 0 0 1-3 5H30.500a3 3 0 0 1-3-5z", "blue") + O(48, 62, 4, "sky") + O(60, 56, 3, "sky") + R(41, 11, 26, 6, "deep", 3) + R(90, 30, 12, 44, "white", 6) + P("M90 50h12v18a6 6 0 0 1-12 0z", "red"),
  eng: R(0, 0, 120, 90, "sky") + P("M0 62h120v28H0z", "blue") + L("M0 84q10-5 20 0t20 0 20 0 20 0 20 0 20 0", "#5a9be0", 2.5) + R(0, 50, 120, 7, "red") + R(28, 14, 7, 60, "red") + R(85, 14, 7, 60, "red") + L("M0 40Q18 38 31 16Q60 64 89 16Q102 38 120 40", "deep", 2.5) + L("M42 32v18M51 40v10M60 43v7M69 40v10M78 32v18M20 32v18M10 38v12M100 32v18M110 38v12", "deep", 1.5),
  build: R(0, 0, 120, 90, "sky") + R(0, 74, 120, 16, "sand") + R(20, 34, 46, 40, "red") + R(26, 40, 9, 10, "sand") + R(39, 40, 9, 10, "sand") + R(52, 40, 9, 10, "sand") + R(26, 56, 9, 10, "sand") + R(39, 56, 9, 18, "deep") + R(52, 56, 9, 10, "sand") + L("M34 14L85 6L103 14", "deep", 1.8) + R(82, 6, 6, 68, "sun") + R(28, 13, 80, 5, "sun") + R(98, 13, 10, 12, "deep") + L("M40 18v10", "deep", 2) + R(33, 27, 14, 5, "deep"),
  fac: R(0, 0, 120, 90, "sky") + O(100, 18, 9, "sun") + P("M0 60Q60 48 120 60V90H0z", "leaf") + R(88, 40, 4, 22, "brown") + O(90, 34, 13, "dark") + O(99, 40, 8, "dark") + P("M0 74h120v16H0z", "dark") + P("M22 46h36l-4 30H26z", "red") + `<ellipse cx="40" cy="46" rx="18" ry="5" fill="${C.sky}" stroke="${C.red}" stroke-width="3"/>` + O(33, 44, 4, "white") + O(41, 41, 5, "white") + O(48, 45, 3, "white") + L("M46 42L70 8", "sun", 4) + L("M22 48c-4-20 40-20 36 0", "deep", 2),
  fix: R(0, 0, 120, 90, "sky") + P("M0 64h120v26H0z", "blue") + P("M16 52h88l-12 22H30z", "red") + P("M24 66h72l-4 8H30z", "deep") + R(40, 34, 36, 18, "white") + R(46, 39, 6, 6, "blue") + R(57, 39, 6, 6, "blue") + R(68, 39, 5, 6, "blue") + R(54, 18, 10, 16, "sun") + R(54, 18, 10, 5, "deep") + O(74, 14, 6, "white") + O(83, 10, 4.5, "white") + L("M0 82q10-5 20 0t20 0 20 0 20 0 20 0 20 0", "#5a9be0", 2.5) + `<g transform="translate(92 66) rotate(45)" fill="#ffcf56"><rect x="-3.5" y="-16" width="7" height="32" rx="3.5"/><path d="M-9-27a11 11 0 1 0 18 0v9H3v-9.5h-6v9.5h-6z"/></g>`,
  med: R(0, 0, 120, 90, "leaf") + R(0, 74, 120, 16, "dark") + R(28, 22, 64, 52, "white") + R(28, 22, 64, 6, "red") + R(54, 33, 12, 4, "red") + R(58, 29, 4, 12, "red") + R(36, 44, 12, 10, "sky") + R(72, 44, 12, 10, "sky") + R(53, 52, 14, 22, "blue") + R(59, 52, 2, 22, "white") + R(36, 60, 12, 8, "sky") + R(72, 60, 12, 8, "sky"),
  train: R(0, 0, 120, 90, "red") + R(0, 72, 120, 18, "brown") + R(18, 12, 84, 46, "dark", 3) + L("M30 26h26M30 36h38M30 46h20", "white", 2.5) + P("M78 46l8-18 8 18z", "sun") + P("M34 66q13-7 26 0 13-7 26 0v10q-13-6-26 0-13-6-26 0z", "white") + L("M60 66v10", "grey", 2),
  move: R(0, 0, 120, 90, "sand") + O(24, 20, 9, "sun") + P("M0 48l26-16 22 14 26-20 46 24v22H0z", "pink") + R(0, 68, 120, 22, "deep") + L("M8 80h14M34 80h14M60 80h14M86 80h14", "sun", 2.5) + R(18, 32, 56, 34, "white", 2) + R(18, 46, 56, 6, "blue") + P("M76 42h16l12 12v12H76z", "red") + P("M81 46h9l8 8H81z", "sky") + O(34, 67, 7, "#0a1c33") + O(60, 67, 7, "#0a1c33") + O(90, 67, 7, "#0a1c33") + O(34, 67, 2.5, "white") + O(60, 67, 2.5, "white") + O(90, 67, 2.5, "white"),
  goods: R(0, 0, 120, 90, "blue") + R(0, 72, 120, 18, "deep") + R(18, 42, 34, 30, "sand") + R(31, 42, 8, 30, "red") + R(56, 36, 42, 36, "sand") + R(73, 36, 8, 36, "white") + R(30, 14, 36, 28, "sand") + R(44, 14, 8, 28, "sun") + P("M66 14h5v22h-5zM52 42h4v30h-4zM98 36h6v36h-6z", "brown"),
  help: R(0, 0, 120, 90, "sun") + R(57, 14, 6, 76, "brown") + P("M30 20h52l12 9-12 9H30z", "red") + P("M90 42H38l-12 9 12 9h52z", "blue") + L("M40 29h28M50 51h28", "white", 3) + P("M0 80q30-10 60 0t60 0v10H0z", "leaf"),
};
const pic = (k) => `<svg viewBox="0 0 120 90" aria-hidden="true">${ART[k] || ART.help}</svg>`;
const spot = (k) => `<div class="spot">${pic(k)}</div>`;

// ---------- What we remember ----------
const texts = (v, n, len) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()).map((x) => x.slice(0, len)).slice(0, n) : []);
const cleanMe = (m) => ({ skills: texts(m?.skills, 60, 60), statuses: texts(m?.statuses, 12, 12).filter((s) => Object.hasOwn(S.ASIDES, s)), state: typeof m?.state === "string" && Object.hasOwn(F.STATES, m.state) ? m.state : "" });
const STAGES = S.STAGES;
const KEEP = ["id", "title", "dept", "sub", "office", "posted", "type", "aside", "due", "naics", "psc", "city", "state", "blurb", "skills", "ai", "n", "aw", "sol", "clr"];
// A price typed as "$12,500", "12500.00", "12k" or "1.5M". Returns null for anything else, such as "-5" or "about 20000".
function priceOf(v) {
  if (typeof v === "number") return Number.isFinite(v) && v >= 0 && v < 1e12 ? Math.round(v * 100) / 100 : null;
  const m = String(v ?? "").trim().replace(/^\$\s*/, "").replace(/,(?=\d{3}\b)/g, "").match(/^(\d+(?:\.\d+)?|\.\d+)\s*([km]|thousand|million)?$/i);
  if (!String(v ?? "").trim()) return 0;
  if (!m) return null;
  const n = +m[1] * ({ k: 1e3, thousand: 1e3, m: 1e6, million: 1e6 }[(m[2] || "").toLowerCase()] || 1);
  return n < 1e12 ? Math.round(n * 100) / 100 : null;
}
const money = (v) => priceOf(v) || 0;
// The copy of a saved posting that was changed last.
const lastChange = (x) => x.history.at(-1)?.at || x.at || "";
function mergeSaved(a, b) {
  const [newer, older] = lastChange(b) > lastChange(a) ? [b, a] : [a, b];
  const history = [...new Map([...older.history, ...newer.history].map((x) => [x.s + x.at, x])).values()].sort((x, y) => (x.at < y.at ? -1 : 1)).slice(-50);
  return { ...newer, note: bothNotes(a.note, b.note), value: newer.value || older.value, at: [a.at, b.at].filter(Boolean).sort()[0] || "", history };
}
const steps = (h) => (Array.isArray(h) ? h.filter((x) => STAGES.includes(x?.s) && typeof x.at === "string" && x.at.length < 40).map((x) => ({ s: x.s, at: x.at })).slice(-50) : []);
function cleanSaved(s) {
  if (!s || typeof s !== "object" || typeof s.row?.id !== "string" || typeof s.row.title !== "string") return null;
  const row = Object.fromEntries(KEEP.map((k) => [k, s.row[k] ?? (k === "skills" ? [] : "")]));
  row.skills = texts(row.skills, 8, 80);
  for (const k of KEEP) if (k !== "skills") row[k] = ["ai", "n", "aw"].includes(k) ? +row[k] || 0 : String(row[k]).slice(0, 600);
  if (!Object.hasOwn(S.CLEARANCE, row.clr)) row.clr = "";
  return { row, stage: STAGES.includes(s.stage) ? s.stage : STAGES[0], note: typeof s.note === "string" ? s.note.slice(0, 2000) : "", at: String(s.at || "").slice(0, 40), value: money(s.value), history: steps(s.history) };
}
const readSaved = () => { const v = mem.get("saved"); return new Map((Array.isArray(v) ? v : []).map(cleanSaved).filter(Boolean).map((s) => [s.row.id, s])); };

let rows = [], feed = null, byId = new Map(), bySol = new Map(), local = null; // local: details of a file loaded by hand
let me = cleanMe(mem.get("me")), saved = readSaved();
let db = null, uid = "", sample = null, fitOf = S.fitter(me);
const blank = { q: "", kind: "", who: "", state: "", bid: "", clr: "", days: "", stage: "", mine: "", sort: "" };
let f = { ...blank }, shown = 20, opened = new Set(), lastFind = "find", lastList = "find", unplacedToo = false, widerToo = false;
let guide = { step: 0, kind: "", state: "", bid: "", days: "" };
const readings = new Map(), shards = new Map(), scroll = {}, focusBack = {};
const shortKind = { it: "Computers and software", prof: "Office and advice", rd: "Research", eng: "Engineering", build: "Building and repair", fac: "Cleaning, grounds, security", fix: "Fixing equipment", med: "Medical", train: "Training and media", move: "Transport", goods: "Products and rentals", other: "Other work" };
const stageName = { bid: "Taking bids now", early: "Still planning", info: "Announcements" };
const typeName = { "Solicitation": "Taking bids", "Combined Synopsis/Solicitation": "Taking bids", "Presolicitation": "Still planning", "Sources Sought": "Still planning, and wants to hear from businesses", "Special Notice": "Announcement" };
const group = (g) => (S.ASIDES[g] ? S.ASIDES[g][0] : "Certain businesses");
const lowerGroup = (g) => ({ small: "small businesses", a8: "8(a) businesses", sdvosb: "service-disabled veteran-owned businesses", vet: "veteran-owned businesses", wosb: "women-owned businesses", edwosb: "economically disadvantaged women-owned businesses", hub: "HUBZone businesses", native: "Native American-owned businesses", local: "local businesses" }[g] || "certain businesses");
const STATUSES = ["small", "sdvosb", "wosb", "edwosb", "a8", "hub", "native"];
const stateName = (s) => F.STATES[s] || s;
const buyer = (r) => r.sub || r.dept || "Agency not listed";
const known = (o, k) => Object.hasOwn(o, k);
const place = (r) => (r.state === "DC" ? "Washington, DC" : [r.city, r.state && stateName(r.state)].filter(Boolean).join(", "));
const canAs = (r, list) => S.canBid(r, list) === "yes";
const clrName = (c) => ({ u: "Clearance, level not stated", s: "Secret clearance", ts: "Top Secret clearance", sci: "TS/SCI clearance" }[c] || "");
const usd = (n, short) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 100 && n % 1 ? 2 : 0, ...(short && n >= 1e6 ? { notation: "compact", maximumFractionDigits: 1 } : {}) });

// ---------- Pieces used on several pages ----------
const day = (t, o = { month: "short", day: "numeric" }) => new Date(t).toLocaleDateString("en-US", o);
const midnight = (t) => new Date(t).setHours(0, 0, 0, 0);
function left(r) {
  if (r.gone) return `<div class="left">No longer listed</div>`;
  if (isNaN(r.t)) return `<div class="left">No deadline<small>listed</small></div>`;
  const n = Math.round((midnight(r.t) - midnight(Date.now())) / S.DAY), closed = r.t < Date.now();
  return `<div class="left ${n <= 7 && !closed ? "soon" : ""}">${closed ? "Closed" : n === 0 ? "Due today" : n === 1 ? "Due tomorrow" : n + " days left"}<small>${closed ? "" : n < 2 ? "" : "Due "}${day(r.t)}</small></div>`;
}
// Can this visitor bid? Said on every posting that is reserved, in words that match what they've told us.
function verdict(r) {
  if (r.stage === "info") return ["maybe", "Announcement, not taking bids"];
  if (r.asideG === "open") return me.statuses.length ? ["yes", "Open to any business"] : null;
  const v = S.canBid(r, me.statuses), who = lowerGroup(r.asideG);
  return v === "yes" ? ["yes", "For " + who + " like yours"] : v === "no" ? ["no", "Only for " + who] : ["maybe", "Only for " + who];
}
const chips = (r, have) => `<span class="chips">${r.skills.map((s) => `<span class="chip ${have.includes(s) ? "have" : ""}">${have.includes(s) ? "✓ " : ""}${esc(s)}</span>`).join("")}</span>`;
const saveBtn = (r, cls = "link", words = ["Save", "✓ Saved"]) => `<button type="button" class="${cls}" data-save="${esc(r.id)}" data-words="${words.join("|")}" aria-pressed="${saved.has(r.id)}" aria-label="${saved.has(r.id) ? "Remove from saved: " : "Save: "}${esc(r.title)}">${words[saved.has(r.id) ? 1 : 0]}</button>`;
function card(r, more = 0) {
  const have = fitOf(r).have, v = verdict(r);
  const meta = [buyer(r), place(r), r.stage === "early" && stageName.early].filter(Boolean);
  const clr = r.clr ? `<span class="clr">${esc(clrName(r.clr))}</span>` : "";
  return `<article class="job" data-id="${esc(r.id)}">${left(r)}<div class="what"><h2><a href="#job-${esc(r.id)}">${esc(r.title || "Untitled posting")}</a></h2>
    <p class="meta">${meta.map((x) => `<span>${esc(x)}</span>`).join("")}${v ? `<span class="verdict ${v[0]}">${esc(v[1])}</span>` : ""}${clr}</p></div>
    <p class="gist ${r.ai ? "" : "raw"}">${esc(r.blurb || "The posting gives no description. Open it to see what's attached.")}</p>
    <p class="has"><b>${r.ai ? "Skills to have:" : "Typical skills:"}</b> ${chips(r, have)}${have.length ? ` <span class="tally">You have ${have.length} of ${r.skills.length}</span>` : ""}</p>
    <div class="acts">${saveBtn(r)}${more ? `<button type="button" class="link" data-group="${esc(r.group)}" aria-label="Show ${more} more titled ${esc(r.title)}">Show ${more} more with this title</button>` : ""}</div></article>`;
}
const stateSelect = (id, value, first) => `<select id="${id}"><option value="">${first}</option>${Object.entries(F.STATES).sort((a, b) => a[1].localeCompare(b[1])).map(([k, n]) => `<option value="${k}" ${k === value ? "selected" : ""}>${n}</option>`).join("")}</select>`;

// ---------- Home ----------
function drawHome() {
  const n = {}; for (const r of rows) for (const k of r.kinds) n[k] = (n[k] || 0) + 1;
  $("town").innerHTML = S.KINDS.map((k) => `<button type="button" data-kind="${k[0]}">${pic(k[0])}<span>${shortKind[k[0]]}<small>${rows.length ? (n[k[0]] || 0).toLocaleString("en-US") + " open" : "&nbsp;"}</small></span></button>`).join("") +
    `<button type="button" data-guide>${pic("help")}<span>Not sure?<small>Answer 4 questions</small></span></button>`;
  if (!rows.length) return;
  const good = rows.filter((r) => r.stage === "bid" && r.t - Date.now() > 3 * S.DAY && S.canBid(r, me.statuses) !== "no" && !(place(r) && !r.state));
  const pick = (list) => { const seen = new Set(), out = []; for (const r of list) if (!seen.has(r.group)) { seen.add(r.group); out.push(r); if (out.length === 4) break; } return out; };
  const near = (r) => (me.state && r.state === me.state ? 1 : 0);
  const mine = me.skills.length ? pick(good.filter((r) => fitOf(r).strong).sort((a, b) => near(b) - near(a) || fitOf(b).score - fitOf(a).score || a.t - b.t)) : [];
  const fresh = pick([...good].sort((a, b) => near(b) - near(a) || b.ai - a.ai || (a.posted < b.posted ? 1 : a.posted > b.posted ? -1 : 0)));
  const who = new Map(); for (const r of rows) who.set(r.dept, (who.get(r.dept) || 0) + 1);
  const top = [...who].filter((x) => x[0]).sort((a, b) => b[1] - a[1]).slice(0, 6);
  $("homeMore").innerHTML = `<div class="wrap section"><h2>${mine.length ? "Picked for your skills" : "Just posted"}${me.state ? ", " + esc(stateName(me.state)) + " first" : ""}</h2><div style="margin-top:.5rem">${(mine.length ? mine : fresh).map((r) => card(r)).join("")}</div>
    <p style="margin-top:.75rem"><a class="btn" href="#${mine.length ? "find--mine-1" : "find"}">${mine.length ? "See everything that fits" : "See all " + rows.length.toLocaleString("en-US") + " postings"}</a></p></div>
    <div class="band"><div class="wrap section"><h2>Who's buying right now</h2><p class="dim" style="margin-top:.4rem">Tap a department to see what it needs.</p>
    <div class="bars">${top.map(([d, c]) => `<button type="button" data-dept="${esc(d)}"><span><span>${esc(d)}</span><span>${c.toLocaleString("en-US")}</span></span><i style="width:${Math.max(2, c / top[0][1] * 100)}%"></i></button>`).join("")}</div></div></div>`;
}

// ---------- The address: #find-boat-repair-in-norfolk--state-VA can be shared or bookmarked ----------
const slug = (s) => String(s).replace(/&/g, " and ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
function toHash(x) {
  let h = "find" + (x.q ? "-" + slug(x.q) : "");
  for (const k of ["kind", "who", "state", "bid", "clr", "days", "stage", "mine", "sort"]) if (x[k]) h += "--" + k + "-" + slug(x[k]);
  return h;
}
function fromHash(h) {
  try { h = decodeURIComponent(h); } catch {}
  const [first, ...rest] = h.split("--"), x = { ...blank, q: first.replace(/^find-?/, "").replace(/[^A-Za-z0-9]+/g, " ").trim() };
  for (const p of rest) { const i = p.indexOf("-"), k = p.slice(0, i), v = p.slice(i + 1); if (known(blank, k) && k !== "q") x[k] = v; }
  if (x.who) { const all = new Set(rows.flatMap((r) => ["d:" + r.dept, "s:" + r.sub])); x.who = [...all].find((v) => slug(v) === x.who) || ""; }
  x.state = x.state.toUpperCase(); if (!known(F.STATES, x.state)) x.state = "";
  if (!known(shortKind, x.kind)) x.kind = "";
  if (!known(stageName, x.stage)) x.stage = "";
  if (!(+x.days > 0 && +x.days < 400)) x.days = "";
  if (!["best", "due", "new", "fit"].includes(x.sort)) x.sort = "";
  if (!CLR_PICKS.includes(x.clr)) x.clr = "";
  if (!/^(as|only)-[a-z0-9]+$/.test(x.bid) || !(x.bid === "only-special" || known(S.ASIDES, x.bid.split("-")[1]))) x.bid = "";
  return x;
}

// ---------- Find ----------
function passes(r, x, skip) {
  if (skip !== "kind" && x.kind && !r.kinds.includes(x.kind)) return false;
  if (skip !== "who" && x.who && (x.who[0] === "d" ? r.dept : r.sub) !== x.who.slice(2)) return false;
  if (skip !== "state" && x.state && r.state !== x.state) return false;
  if (skip !== "bid" && x.bid) { const g = x.bid.split("-")[1]; if (x.bid[0] === "a" ? r.stage === "info" || !canAs(r, g === "open" ? [] : [g]) : r.asideG !== g) return false; }
  if (skip !== "clr" && x.clr) { const [how, c] = x.clr.split("-"), have = r.clr || ""; if (how === "need" ? have !== (c === "none" ? "" : c) : !S.clearedFor(have, c === "none" ? "" : c)) return false; }
  if (skip !== "days" && x.days && !(r.t - Date.now() >= x.days * S.DAY)) return false;
  if (skip !== "stage" && x.stage && r.stage !== x.stage) return false;
  return !x.mine || (fitOf(r).fits && S.canBid(r, me.statuses) !== "no");
}
const FILTERS = ["kind", "who", "state", "bid", "clr", "days", "stage"];
// need-s: the posting asks for Secret. upto-ts: work someone holding Top Secret can do.
const CLR_PICKS = ["need-none", "need-s", "need-ts", "need-sci", "need-u", "upto-none", "upto-s", "upto-ts", "upto-sci"];
let result = [], base = [];
function drawFind() {
  const q = F.parse(f.q);
  if (q.near && me.state && !q.state) q.state = me.state;
  const found = F.run(rows, q, (r, list) => canAs(r, list));
  let hits = found.hits;
  if (widerToo && found.where === "city") hits = F.run(rows, { ...q, city: "", state: found.state }, (r, list) => canAs(r, list)).hits;
  if (unplacedToo) hits = hits.concat(found.unplaced);
  const rank = new Map(hits.map((h) => [h.r.id, h.rank]));
  base = hits.map((h) => h.r);
  const worded = q.terms.length > 0, sort = f.sort || (f.mine ? "fit" : "best"), t = (r) => (isNaN(r.t) ? 9e15 : r.t);
  const home = (r) => (me.state && !q.state && !f.state && r.state === me.state ? 1 : 0);
  // Suggested: the visitor's own state first, then the best match, then jobs with enough time left to act on.
  const soon = (r) => (r.t - Date.now() < 4 * S.DAY ? 1 : 0), idle = (r) => (r.stage === "info" ? 1 : 0);
  const by = {
    best: (a, b) => home(b) - home(a) || rank.get(b.id) - rank.get(a.id) || idle(a) - idle(b) || soon(a) - soon(b) || t(a) - t(b), due: (a, b) => t(a) - t(b),
    new: (a, b) => (a.posted < b.posted ? 1 : a.posted > b.posted ? -1 : t(a) - t(b)), fit: (a, b) => home(b) - home(a) || fitOf(b).score - fitOf(a).score || t(a) - t(b),
  };
  result = base.filter((r) => passes(r, f)).sort(by[sort] || by.due);

  // Say back what we understood, so a wrong guess is easy to spot.
  const on = FILTERS.filter((k) => f[k]), lines = [], say = (x) => (q.fixed.find((y) => y[0] === x.say) || [0, x.say])[1];
  const titleCase = (s) => s.replace(/\b[a-z]/g, (c) => c.toUpperCase());
  const spot2 = q.city && !(widerToo && found.where === "city") ? titleCase(q.city) + (found.state ? ", " + stateName(found.state) : "") : found.state ? stateName(found.state) : "";
  const kept = q.terms.filter((x) => !(found.dropped || []).includes(x));
  const heard = [[...q.soft, ...kept].length && (() => { const at = (x) => { const i = f.q.toLowerCase().indexOf(x.say.toLowerCase().split(" ")[0]); return i < 0 ? 999 : i; }; return [...q.soft, ...kept].sort((a, b) => at(a) - at(b)).map(say).join(" "); })(), q.agencies.length && !found.noBuyer && "for " + q.agencies.map((a) => a.label).join(" or "), spot2 && found.where !== "any" && "in " + spot2, q.aside && "that " + lowerGroup(q.aside) + " can bid on", q.stage && stageName[q.stage].toLowerCase()].filter(Boolean).join(" ");
  if (f.q && heard && result.length) lines.push(`Showing ${esc(heard)}.${q.note ? ` <button type="button" class="link" data-instead="${esc(q.note.from + "|" + q.note.to)}">Did you mean ${esc(q.note.say)}?</button>` : ""}`);
  for (const [a, b] of q.fixed) lines.push(`We read “${esc(a)}” as <b>${esc(b)}</b>.`);
  if (f.kind && !f.q) lines.unshift(esc(shortKind[f.kind]) + ".");
  if (found.either && kept.length > 1) lines.push("These match any one of those.");
  if (found.noBuyer) lines.push(`<b>${esc(found.noBuyer)} isn't asking for this right now</b>, so here are other buyers.`);
  if (found.stock) lines.push(`<b>Stock number ${esc(found.stock[0])} isn't listed right now</b>, so here are others in the same group, ${esc(found.stock[1])}.`);
  if (q.lost) lines.push(`<b>We didn't understand “${esc(f.q)}”</b>, so here's everything. Try a plain word for the work, such as “painting”.`);
  if (q.vague) lines.push(`<b>Add the kind of work</b> to narrow this down, such as “painting” or “bookkeeping”. New here? <a href="#start">See how it works</a>.`);
  if (result.length && home(result[0]) && sort !== "due" && sort !== "new") lines.push(`${esc(stateName(me.state))} jobs come first. <a href="#skills">Change</a>`);
  if (result.length) {
    if (found.clash) lines.push(`<b>No posting mentions all of that</b>, so these match “${esc(kept.map(say).join(" "))}”.`);
    else if (found.dropped?.length) lines.push(`<b>No posting mentions ${esc(found.dropped.map((x) => "“" + x.say + "”").join(" or "))}</b>, so these match the rest.`);
    else if (found.weak) lines.push(`<b>Nothing is mainly ${esc(kept.map(say).join(" and "))} right now.</b> These mention something close to it.`);
    if (found.where === "state" && q.city) lines.push(`<b>Nothing in ${esc(titleCase(q.city))} right now</b>, so here's the rest of ${esc(stateName(found.state))}.`);
    else if (found.where === "state" && q.town) lines.push(`<b>Nothing in ${esc(titleCase(q.town))} itself right now</b>, so here's all of ${esc(stateName(found.state))}.`);
    if (found.where === "any") lines.push(`<b>Nothing in ${esc(spot2)} right now</b>, so here are other places.`);
    const inFilter = (list) => list.filter((h) => passes(h.r, f)).length, loose = inFilter(found.unplaced);
    const wide = found.wider && !widerToo ? inFilter(F.run(rows, { ...q, city: "", state: found.state }, (r, list) => canAs(r, list)).hits) - inFilter(found.hits) : 0;
    if (wide > 0) lines.push(`<button type="button" class="link" data-wider>Add ${wide} more from the rest of ${esc(stateName(found.state))}</button>`);
    if (loose && !unplacedToo) lines.push(`<button type="button" class="link" data-unplaced>Add ${loose} that ${loose === 1 ? "doesn't" : "don't"} say where the work is</button>`);
  }
  const askWhere = q.near;
  const hidden = base.length - result.length;
  $("heard").innerHTML = result.length || !f.q && !on.length && !f.mine ?
    `<h1 tabindex="-1">${count(result.length, "open posting")}${f.mine ? (result.length === 1 ? " fits" : " fit") + " your skills" : ""}</h1>` :
    `<h1 tabindex="-1">${f.mine && !me.skills.length ? "Add your skills first" : "Nothing open fits that right now"}</h1>`;
  $("heard").innerHTML += lines.map((x) => `<p>${x}</p>`).join("") + (askWhere ? `<p class="where"><label for="nearme"><b>Where are you?</b></label> ${stateSelect("nearme", me.state, "Choose your state")} <button type="button" class="btn" data-near>Go</button></p>` : "");

  const tally = (key, of) => { const m = new Map(); for (const r of base) if (passes(r, f, key)) for (const v of [of(r)].flat()) if (v) m.set(v, (m.get(v) || 0) + 1); return m; };
  const opt = (k, v, n, c) => `<option value="${esc(v)}" ${String(f[k]) === String(v) ? "selected" : ""}>${esc(n)}${c === undefined ? "" : " (" + c.toLocaleString("en-US") + ")"}</option>`;
  const sel = (key, label, any, body) => `<label>${label}<select data-f="${key}" id="f-${key}" class="${f[key] ? "on" : ""}">${any ? `<option value="">${any}</option>` : ""}${body}</select></label>`;
  const opts = (key, m, name, order) => { if (f[key] && !m.has(f[key])) m.set(f[key], 0); return [...m].sort(order || ((a, b) => b[1] - a[1])).map(([v, c]) => opt(key, v, name(v), c)).join(""); };
  const dep = tally("who", (r) => "d:" + r.dept), tree = new Map();
  for (const r of base) if (passes(r, f, "who") && r.sub && r.sub !== r.dept) { const m = tree.get(r.dept) || tree.set(r.dept, new Map()).get(r.dept); m.set(r.sub, (m.get(r.sub) || 0) + 1); }
  let whoOpts = [...dep].sort((a, b) => b[1] - a[1]).map(([v, c]) => opt("who", v, v.slice(2) || "Not listed", c) + [...(tree.get(v.slice(2)) || [])].sort((a, b) => b[1] - a[1]).map(([s, n]) => opt("who", "s:" + s, "\u00a0\u00a0\u00a0" + s, n)).join("")).join("");
  if (f.who && !whoOpts.includes("selected")) whoOpts = opt("who", f.who, f.who.slice(2), 0) + whoOpts;
  const forBid = base.filter((r) => passes(r, f, "bid"));
  const bidOpts = `<optgroup label="Jobs I can bid on as a…">${["open", ...STATUSES].map((g) => opt("bid", "as-" + g, g === "open" ? "Business of any type" : group(g) + (g === "small" ? "" : " business"), forBid.filter((r) => r.stage !== "info" && canAs(r, g === "open" ? [] : [g])).length)).join("")}</optgroup><optgroup label="Reserved only for…">${[...tally("bid", (r) => (r.asideG === "open" ? "" : r.asideG))].sort((a, b) => b[1] - a[1]).map(([g, c]) => opt("bid", "only-" + g, group(g), c)).join("")}</optgroup>`;
  const forClr = base.filter((r) => passes(r, f, "clr")), nClr = (v) => forClr.filter((r) => passes(r, { ...blank, clr: v })).length;
  const clrOpts = `<optgroup label="The posting mentions…">${[["none", "No clearance"], ["s", "Secret"], ["ts", "Top Secret"], ["sci", "TS/SCI"], ["u", "A clearance, but not its level"]].map(([v, n]) => opt("clr", "need-" + v, n, nClr("need-" + v))).join("")}</optgroup><optgroup label="Work I can do, holding…">${[["s", "Secret"], ["ts", "Top Secret"], ["sci", "TS/SCI"]].map(([v, n]) => opt("clr", "upto-" + v, n, nClr("upto-" + v))).join("")}</optgroup>`;
  const focus = document.activeElement?.id;
  const menus = [sel("kind", "Kind of work", "Any kind", opts("kind", tally("kind", (r) => r.kinds), (v) => shortKind[v] || v)),
    sel("who", "Who's buying", "Any agency", whoOpts),
    sel("state", "Where", "Anywhere", opts("state", tally("state", (r) => r.state), stateName, (a, b) => stateName(a[0]).localeCompare(stateName(b[0])))),
    sel("bid", "Who can bid", "Show all", bidOpts),
    sel("clr", "Security clearance", "Any", clrOpts),
    sel("days", "Time to bid", "Any deadline", [7, 14, 30].map((d) => opt("days", d, `At least ${d} days`)).join("")),
    sel("stage", "Stage", "Any stage", opts("stage", tally("stage", (r) => r.stage), (v) => stageName[v]))];
  const box = $("filters");
  if (box.children.length !== menus.length) box.innerHTML = menus.join("");
  else menus.forEach((m, i) => { const now = box.children[i], menu = now.querySelector("select"); if (menu === document.activeElement) menu.className = f[menu.dataset.f] ? "on" : ""; else now.outerHTML = m; });
  $("sortby").innerHTML = `<label>Sort by<select data-f="sort" id="f-sort">${[["best", "Suggested"], ["due", "Closing soonest"], ["new", "Newest"], ...(me.skills.length ? [["fit", "My skills"]] : [])].map(([v, n]) => `<option value="${v}" ${sort === v ? "selected" : ""}>${n}</option>`).join("")}</select></label>`;
  if (focus === "f-sort") $(focus).focus();
  $("narrow").textContent = $("filters").classList.contains("show") ? "Hide filters" : "Filter these" + (on.length ? " (" + on.length + " on)" : "");

  // Postings with the same title and buyer are folded into one card.
  const groups = new Map(); for (const r of result) (groups.get(r.group) || groups.set(r.group, []).get(r.group)).push(r);
  const cards = []; for (const [k, list] of groups) if (list.length > 2 && !opened.has(k)) cards.push([list[0], list.length - 1]); else if (opened.has(k) || list.length > 1) for (const r of list) cards.push([r, 0]); else cards.push([list[0], 0]);
  if (sort !== "best") { const order = new Map(result.map((r, i) => [r.id, i])); cards.sort((a, b) => order.get(a[0].id) - order.get(b[0].id)); }
  const clear = on.length || f.mine ? `<p class="clear"><button type="button" class="link" data-clear>Clear ${f.mine && !on.length ? "“fits my skills”" : count(on.length + (f.mine ? 1 : 0), "filter")}</button></p>` : "";
  let none = "";
  if (!result.length) {
    const nameOf = (k) => $("f-" + k)?.selectedOptions[0]?.textContent.replace(/ \([\d,]+\)$/, "").trim() || f[k];
    // Which single choice, if dropped, brings postings back?
    const back = [...on, ...(f.mine ? ["mine"] : [])].map((k) => [k, base.filter((r) => passes(r, { ...f, [k]: "" })).length]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
    const tips = q.terms.length && !q.agencies.length && !q.terms.some((x) => x.trades || x.code) ? "We don't know that kind of work by name. Try a plainer word for it, or pick a kind of work." : "New postings arrive every day, so check back, or try a wider search.";
    none = `<div class="empty">${spot("help")}<div>${f.mine && !me.skills.length ? `<p>Tell us what you're good at and we'll find postings that fit.</p><a class="btn main" href="#skills">Add my skills</a>` :
      hidden > 0 ? `<p><b>${back.length ? "Your choices rule everything out." : "Your choices are hiding " + count(hidden, "posting") + "."}</b> ${back.length ? "Drop one to see more:" : ""}</p><div class="drop">${back.map(([k, n]) => `<button type="button" class="btn" data-drop1="${k}">${k === "mine" ? "Fits my skills" : esc(nameOf(k))} × <span class="small">shows ${n.toLocaleString("en-US")}</span></button>`).join("")}<button type="button" class="${back.length ? "link" : "btn main"}" data-clear>Clear all choices</button></div>` :
      `<p>${tips}</p><a class="btn main" href="#guide">Help me choose</a>`}</div></div>`;
  }
  $("list").innerHTML = (result.length ? clear : "") + (cards.slice(0, shown).map(([r, m]) => card(r, m)).join("") || none) +
    (cards.length > shown ? `<p class="morebtn"><button type="button" class="btn" data-more>Show ${Math.min(20, cards.length - shown)} more</button></p>` : "");
  clearTimeout(sayT); sayT = setTimeout(() => { $("live").textContent = view() === "find" ? $("heard").querySelector("h1").textContent : ""; }, 900);
}
let sayT;
const depth = {};               // results address -> how much of it was open
const remember = () => { depth[lastFind] = { shown, opened, unplacedToo, widerToo }; };
const recall = (h) => { const d = depth[h]; shown = d?.shown || 20; opened = d?.opened || new Set(); unplacedToo = d?.unplacedToo || false; widerToo = d?.widerToo || false; };
// Go to a set of results. A new search starts clean; typing in the results box keeps the filters that still make sense.
function go(x) { remember(); shown = 20; $("filters").classList.remove("show"); $("narrow").setAttribute("aria-expanded", "false"); const h = toHash({ ...blank, ...x }); delete depth[h]; scroll[h] = 0; recall(h); delete focusBack[h]; if (location.hash.slice(1) === h) route(); else location.hash = h; }
// Changes to the results you're looking at. The first letter typed starts a new step for the Back button; the rest update it.
let typed = "";
function stay(x, typing) {
  f = { ...f, ...x }; remember(); const h = toHash(f), old = location.hash.slice(1); delete depth[h]; recall(h);
  try { typing && typed !== old ? history.pushState(null, "", "#" + h) : history.replaceState(null, "", "#" + h); } catch {}
  typed = typing ? h : ""; lastFind = lastList = lastHash = h; drawFind(); setTitle();
}

// ---------- Help me choose ----------
const GUIDE = [
  { key: "kind", ask: "What do you do?" },
  { key: "state", ask: "Where can you work?", any: "Anywhere", help: "Pick the state you want jobs in. Only states with open jobs are listed." },
  { key: "bid", ask: "Is your business any of these?", any: "Not sure", help: "You'll see jobs open to everyone too. Pick the one that fits best." },
  { key: "days", ask: "How long do you need to put a bid together?", any: "I can move fast" },
];
function drawGuide() {
  const g = GUIDE[guide.step], x = { ...blank, kind: guide.kind, state: guide.state, bid: guide.bid, days: guide.days };
  const n = (v) => rows.filter((r) => passes(r, { ...x, [g.key]: v })).length;
  const list = g.key === "kind" ? S.KINDS.map((k) => [k[0], shortKind[k[0]]]) :
    g.key === "state" ? [...new Set(rows.filter((r) => passes(r, x, "state")).map((r) => r.state))].filter((s) => F.STATES[s]).map((s) => [s, stateName(s)]).sort((a, b) => a[1].localeCompare(b[1])) :
    g.key === "bid" ? [...STATUSES.map((s) => ["as-" + s, group(s)]), ["as-open", "None of these"]] : [["7", "A week"], ["14", "Two weeks"], ["30", "A month"]];
  $("p-guide").innerHTML = `<div class="ask tall"><div class="wrap"><div class="steps4" aria-hidden="true">${GUIDE.map((_, i) => `<i class="${i <= guide.step ? "on" : ""}"></i>`).join("")}</div>
    <h1 tabindex="-1"><span class="sr">Question ${guide.step + 1} of 4: </span>${g.ask}</h1>${g.help ? `<p class="lead">${g.help}</p>` : ""}
    ${g.key === "kind" ? `<div class="town">${list.map(([v, t]) => `<button type="button" data-pick="${v}">${pic(v)}<span>${t}</span></button>`).join("")}</div>` :
    `<div class="picks ${g.key}">${g.any ? `<button type="button" data-pick="">${g.any}<small>${count(n(""), "posting")}</small></button>` : ""}${list.map(([v, t]) => `<button type="button" data-pick="${esc(v)}">${esc(t)}<small>${count(n(v), "posting")}</small></button>`).join("")}</div>`}
    <p class="after">${guide.step ? `<button type="button" class="link" data-back>Back</button>` : ""}<button type="button" class="link" data-finish>Skip the rest and see ${count(rows.filter((r) => passes(r, x)).length, "posting")}</button></p></div></div>`;
}
const finishGuide = () => { if (guide.state && !me.state) changeMe({ state: guide.state }); if (guide.bid && guide.bid !== "as-open") { const s = guide.bid.slice(3); if (!me.statuses.includes(s)) changeMe({ statuses: [...me.statuses, s] }); } go({ kind: guide.kind, state: guide.state, bid: guide.bid, days: guide.days }); };

// ---------- One posting ----------
async function details(r) {
  if (local) return local.get(r.id);
  const k = S.shardOf(r.id);
  if (!shards.has(k)) shards.set(k, fetch(`data/d/${k}.json`).then((x) => { if (!x.ok) throw 0; return x.json(); }).catch(() => { shards.delete(k); return {}; }));
  return (await shards.get(k))[r.id];
}
let openJob = "", jobTitle = "";
const newer = (r) => (r?.sol ? bySol.get(r.sol + "|" + r.dept + "|" + r.sub) : null);
async function drawJob(id, focus) {
  openJob = id; jobTitle = "";
  const box = $("p-job"), r = byId.get(id) || (saved.has(id) ? dress({ ...saved.get(id).row, gone: rows.length > 0 && !(S.dueTime(saved.get(id).row.due) < Date.now()) }) : null);
  const done = () => { setTitle(); if (focus) box.querySelector("h1")?.focus({ preventScroll: true }); };
  if (!r) {
    box.innerHTML = rows.length ? `<div class="wrap section"><h1 tabindex="-1">That posting isn't listed any more</h1><div class="empty">${spot("help")}<div><p>It has closed, been taken down, or been replaced by an updated version.</p><a class="btn main" href="#find">Find other work</a></div></div></div>` : `<div class="wrap section">${failed ? sorry : `<h1 tabindex="-1">Loading…</h1>`}</div>`;
    return done();
  }
  if (box.dataset.id !== id) box.innerHTML = `<div class="wrap section"><p class="dim">Loading…</p></div>`;
  const more = (await details(r)) || {};
  if (openJob !== id) return;
  let ai = more.ai || readings.get(id), brief = !ai && r.ai;   // brief: a saved copy of a posting that has left the list
  if (!ai && db) { try { const s = await db.doc("readings/" + id).get(); if (s.exists) { ai = S.tidy(s.data()); if (ai) readings.set(id, ai); } } catch {} if (openJob !== id) return; }
  const v = ai ? { ...r, skills: ai.skills, blurb: ai.summary, ai: 1, clr: S.higher(r.clr || "", S.clearance(ai.musts.join(". "))) } : r, have = fitOf(v).have, real = /^[0-9a-f]{32}$/i.test(id), s = saved.get(id), next = r.gone && newer(r);
  const zone = (t) => (new Date(t).toLocaleTimeString("en-US", { timeZoneName: "short" }).match(/[A-Z]{2,5}$|GMT.*$/) || [""])[0];
  const like = rows.filter((x) => x.id !== id && x.group !== r.group && x.stage === "bid" && S.canBid(x, me.statuses) !== "no")
    .map((x) => [x, (x.psc && x.psc.slice(0, 4) === r.psc.slice(0, 4) ? 6 : x.psc && x.psc.slice(0, 2) === r.psc.slice(0, 2) ? 3 : 0) + (x.naics && x.naics.slice(0, 4) === r.naics.slice(0, 4) ? 3 : 0) + (x.state && x.state === r.state ? 1 : 0)]).filter((x) => x[1] >= 3).sort((a, b) => b[1] - a[1] || a[0].t - b[0].t);
  const seen = new Set(), similar = like.map((x) => x[0]).filter((x) => !seen.has(x.group) && seen.add(x.group)).slice(0, 3);
  const facts = [["Buyer", [r.dept, r.sub !== r.dept && r.sub, r.office].filter(Boolean).join(", ")], ["Where", place(r) || "Not stated"], ["Who can bid", r.asideG === "open" ? "Any business" : "Only " + lowerGroup(r.asideG)], ["Security clearance", (v.clr ? clrName(v.clr) : "None mentioned") + ". We read this from the posting's wording, so confirm it in the attachments."], ["Stage", typeName[r.type] || r.type], ["Reply by", isNaN(r.t) ? "Not listed" : /T/.test(r.due) ? new Date(r.t).toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" }) + " " + zone(r.t) + " (your time)" : day(r.t, { dateStyle: "full" })], ["Posted", r.posted ? day(S.dueTime(r.posted), { dateStyle: "medium" }) : ""], ["Posting number", r.sol], ["Title on SAM.gov", more.title && more.title !== r.title ? more.title : ""], ["Industry code (NAICS)", r.naics], ["Product or service code", r.psc]];
  const vd = S.canBid(r, me.statuses), g = r.asideG;
  const bidBox = r.gone ? "" : r.stage === "info" ? `<div class="can"><b>This is an announcement.</b><p>It isn't taking bids. It tells businesses what the agency is planning or has decided.</p></div>` :
    g === "open" ? `<div class="can yes"><b>Any registered business can ${r.stage === "bid" ? "bid" : "reply"}.</b></div>` :
    vd === "yes" ? `<div class="can yes"><b>It's for ${esc(lowerGroup(g))}, like yours.</b><p>${g === "small" ? "Check the size limit for the industry code." : "You may need to be certified first."} <a href="#start-set-asides">How that works</a></p></div>` :
    vd === "no" ? `<div class="can no"><b>You can't bid on this one yourself.</b><p>It's only for ${esc(lowerGroup(g))}. You could still work for the company that wins. <a href="#start-set-asides">How that works</a></p></div>` :
    `<div class="can"><b>Only ${esc(lowerGroup(g))} can bid.</b>${STATUSES.includes(g) || g === "vet" ? `<p>Is that you?</p><p><button type="button" class="btn" data-iam="${g === "vet" ? "sdvosb" : g}">Yes, that's my business</button></p>` : ""}<p><a href="#start-set-asides">How that works</a></p></div>`;
  box.dataset.id = id; jobTitle = r.title;
  box.innerHTML = `<div class="wrap"><p class="crumb"><a class="link" href="#${lastList}">${lastList === "saved" ? "Back to my bids" : lastList === "reports" ? "Back to reports" : lastList === "home" ? "Back to home" : "Back to results"}</a></p>
  <h1 tabindex="-1" class="jobname">${esc(r.title || "Untitled posting")}</h1>
  <p class="dim jobmeta">${esc([buyer(r), place(r)].filter(Boolean).join(" · "))}</p>
  ${next ? `<p class="flash"><b>This posting has been updated.</b> <a href="#job-${esc(next.id)}">See the new version</a>, due ${isNaN(next.t) ? "date not listed" : day(next.t)}.</p>` : r.gone ? `<p class="flash"><b>This posting isn't in the latest list.</b> It may have closed, been cancelled or been awarded.</p>` : ""}
  <div class="page"><div class="body">
    <section class="read ${ai || brief ? "" : "plain"}"><h2>${ai || brief ? "In plain English" : "What the posting says"}</h2>${ai || brief ? "" : `<p class="small dim">Our AI hasn't read this one yet${v.blurb ? ", so this is the agency's own wording" : ""}.</p>`}
      <p class="gistline">${esc(v.blurb || "The posting gives no description. The details are in its attachments on SAM.gov.")}</p>
      <h3>${ai || brief ? "Skills to have before you apply" : "Typical skills for this kind of work"}</h3>
      <p id="tally">${have.length ? `You have ${have.length} of ${v.skills.length}.` : "Tick the ones you have, and we'll use them to find better matches."}</p>
      <ul class="sk">${v.skills.map((x) => `<li><span>${esc(x)}</span><button type="button" data-skill="${esc(x)}" aria-pressed="${have.includes(x)}" aria-label="I have this skill: ${esc(x)}">${have.includes(x) ? "✓ I have this" : "I have this"}</button></li>`).join("")}</ul>
      ${ai?.musts.length ? `<h3>You'll also need</h3><ul class="must">${ai.musts.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}
      ${ai ? `<h3>${esc(S.LEVELS[ai.level])}</h3><p>${esc(ai.tip)}</p><p class="small fine">Written by AI from the posting's description. It hasn't read the attachments, so check those before you bid.</p>` : ""}
      ${!ai && sample ? `<p style="margin-top:1rem"><button type="button" class="btn main" data-read>Explain this one with AI</button></p><p id="readmsg" role="status"></p>` : ""}</section>
    ${r.n > 1 && !r.gone ? `<p class="flash"><b>The agency has updated this posting.</b> You're seeing the latest version.</p>` : ""}${r.aw ? `<p class="flash"><b>An award has been posted under this number.</b> Check that it's still taking bids.</p>` : ""}
    <h2 class="sub">The facts</h2><dl class="facts">${facts.filter((x) => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
    ${more.desc && (ai || more.desc.length > v.blurb.length + 20) ? `<details class="orig"><summary class="link">Read the original wording</summary><p>${esc(more.desc)}${more.desc.length >= 3999 ? "…" : ""}</p></details>` : ""}
  </div><aside class="side" aria-label="Deadline and actions">${left(r)}
    ${real ? `<a class="btn main" target="_blank" rel="noopener" href="https://sam.gov/workspace/contract/opp/${esc(id)}/view">Open on SAM.gov</a>` : `<p class="small dim">Made-up posting, so there's nothing to open on SAM.gov.</p>`}
    ${saveBtn(r, "btn")}<button type="button" class="btn" data-copy>Copy link</button>${bidBox}
    ${!r.gone && r.stage === "bid" && r.t - Date.now() < 14 * S.DAY ? `<p class="small dim">You must already be registered on SAM.gov to bid. New registrations take at least ten business days.</p>` : ""}
    ${s?.note ? `<div class="can" data-notebox><b>Your note</b><p style="white-space:pre-wrap">${esc(s.note)}</p></div>` : ""}</aside></div>
  ${similar.length ? `<h2 class="sub">More like this</h2><div>${similar.map((x) => card(x)).join("")}</div>` : ""}</div>`;
  done();
}
async function readNow(id) {
  const r = byId.get(id) || saved.get(id)?.row, say = (t) => { if (openJob === id && $("readmsg")) $("readmsg").textContent = t; };
  if (!r) return;
  say("Reading. This takes a few seconds…");
  try {
    const more = (await details(r)) || {};
    const a = S.tidy(await sample.json(S.ask(r, more.desc || r.blurb) + "\n\nReply with only a JSON object with the keys summary, skills, musts, level and tip."));
    if (!a) throw { code: "shape" };
    readings.set(id, a);
    const live = byId.get(id); if (live) Object.assign(live, { blurb: a.summary, skills: a.skills, ai: 1, clr: S.higher(live.clr || "", S.clearance(a.musts.join(". "))) });
    if (db) db.doc("readings/" + id).set(a).catch(() => {}); // shared, so the next visitor doesn't wait
    if (openJob === id && view() === "job") drawJob(id, true);
  } catch (e) { say(e.code === "not_granted" ? "This page needs your permission to use AI." : e.code === "rate_limited" ? "The AI is busy. Try again in a minute." : "That didn't work. Try again."); }
}

// ---------- Saved ----------
let savedView = "";
const mover = `<details class="mover"><summary class="link">Back up, or move to another device</summary><p>Copy your saved postings, prices, notes and skills here, then paste them into this same box on your other phone or computer. Anything already there is kept.</p><p><button type="button" class="btn" data-export>Copy my backup</button></p><label class="small"><b>Paste a backup</b><textarea class="imp" rows="3" autocomplete="off" spellcheck="false"></textarea></label><p><button type="button" class="btn" data-import>Add these</button></p></details>`;
function takeIn(text) {
  let j = null; try { j = JSON.parse(text); } catch {}
  const list = (Array.isArray(j?.saved) ? j.saved : []).map(cleanSaved).filter(Boolean), them = cleanMe(j?.me);
  if (!j || j.app !== "bidscout") return toast("That isn't a Bid Scout backup. Copy it again from your other device.");
  let n = 0;
  for (const s of list) { const old = saved.get(s.row.id); if (storeSaved(s.row.id, old ? { ...mergeSaved(old, s), row: old.row } : s)) n += old ? 0 : 1; }
  changeMe((m) => ({ skills: [...m.skills, ...them.skills.filter((s) => !m.skills.some((x) => F.norm(x) === F.norm(s)))], statuses: [...new Set([...m.statuses, ...them.statuses])], state: m.state || them.state }));
  draw(); toast("Added " + count(n, "posting") + " and your skills"); $("p-" + view())?.querySelector("h1")?.focus({ preventScroll: true });
}
// Two versions of a note: keep everything, without repeating what both share.
const bothNotes = (a, b) => (!b || a.includes(b) ? a : !a || b.includes(a) ? b : a + "\n" + b).slice(0, 2000);
// Tracker and Reports share one place in the menu.
const subnav = (on) => `<nav class="subnav" aria-label="My bids">${[["saved", "Tracker"], ["reports", "Reports"]].map(([h, n]) => `<a href="#${h}" ${on === h ? 'aria-current="page"' : ""}>${n}</a>`).join("")}</nav>`;
function drawSaved() {
  badge();
  const all = [...saved.values()].map((s) => {
    const live = byId.get(s.row.id), r = live || dress({ ...s.row, gone: rows.length > 0 && !(S.dueTime(s.row.due) < Date.now()) });
    return { s, r, next: live ? null : newer(s.row), over: r.t < Date.now() || !!r.gone };
  }).sort((a, b) => (a.over && !a.next) - (b.over && !b.next) || (isNaN(a.r.t) ? 9e15 : a.r.t) - (isNaN(b.r.t) ? 9e15 : b.r.t));
  const tabs = STAGES.map((x) => [x, all.filter((o) => o.s.stage === x).length]).filter((x) => x[1]);
  if (savedView && !tabs.some((x) => x[0] === savedView)) savedView = "";
  const list = all.filter((o) => !savedView || o.s.stage === savedView);
  for (const { s } of all) base0.set(s.row.id, s.note);
  $("p-saved").innerHTML = `<div class="wrap section">${subnav("saved")}<h1 tabindex="-1">${all.length ? "Track your bids" : "Nothing saved yet"}</h1>` + (all.length ? `<p class="dim">Set where each one stands and add your price. Your <a href="#reports">reports</a> are built from this. Kept in this browser${db ? " and your account" : ". Clearing its data removes them, so download a backup now and then"}.</p>
    ${tabs.length > 1 ? `<div class="tabs" role="group" aria-label="Show">${[["", "All"], ...tabs].map(([v, n]) => `<button type="button" data-tab="${v}" aria-pressed="${savedView === v}">${v || "All"} ${v ? n : all.length}</button>`).join("")}</div>` : ""}
    <div class="keep">${list.map(({ s, r, next, over }) => `<article class="kept ${over && !next ? "over" : ""}" data-track="${esc(s.row.id)}">${left(r)}<div class="what"><h2><a href="#job-${esc(r.id)}">${esc(r.title)}</a></h2><p class="meta"><span>${esc(buyer(r))}</span>${place(r) ? `<span>${esc(place(r))}</span>` : ""}${(v => v ? `<span class="verdict ${v[0]}">${esc(v[1])}</span>` : "")(over ? null : verdict(r))}${r.clr ? `<span class="clr">${esc(clrName(r.clr))}</span>` : ""}</p>
      ${next ? `<p class="flash"><b>Updated by the agency.</b> New deadline: ${isNaN(next.t) ? "not listed" : day(next.t)}. <button type="button" class="link" data-swap="${esc(next.id)}">Switch to the new version</button></p>` : ""}</div>
      <label class="small st">Where it stands<select id="st-${esc(s.row.id)}" aria-label="Where it stands: ${esc(r.title)}">${STAGES.map((x) => `<option ${x === s.stage ? "selected" : ""}>${x}</option>`).join("")}</select></label>
      <label class="small vl">Your price ($)<input id="vl-${esc(s.row.id)}" inputmode="decimal" autocomplete="off" placeholder="Such as 25000" maxlength="16" value="${s.value || ""}" aria-label="Your price in dollars: ${esc(r.title)}"></label>
      <label class="small nt">Notes to yourself<textarea id="nt-${esc(s.row.id)}" aria-label="Notes: ${esc(r.title)}" rows="1" maxlength="2000">${esc(s.note)}</textarea></label>
      <button type="button" class="link" data-remove aria-label="Remove ${esc(r.title)}">Remove</button></article>`).join("")}</div>${mover}</div>` :
    `<div class="empty">${spot("prof")}<div><p>Press Save on any posting and it will wait for you here, with its deadline and room for notes. Then mark where each bid stands, and your reports fill in.</p><a class="btn main" href="#find">Find work</a></div></div>${mover}</div>`);
  for (const t of $("p-saved").querySelectorAll("textarea")) grow(t);
}

// ---------- Reports ----------
function drawReports() {
  badge(); flush();
  const all = [...saved.values()], x = S.report(all, (r) => r.sub || r.dept || "Agency not listed");
  const pct = (v) => (v === null ? "None yet" : Math.round(v * 100) + "%");
  const kindName = (k) => shortKind[k] || "Other work";
  const table = (title, list, name, note = "") => list.length ? `<h2 class="sub">${title}</h2>${note}<p class="small dim swipe">Slide the table sideways to see every column.</p><div class="scroll"><table><thead><tr><th scope="col">${title.replace(/^By /, "").replace(/^\w/, (c) => c.toUpperCase())}</th><th scope="col">Tracked</th><th scope="col">Sent</th><th scope="col">Won</th><th scope="col">Win rate</th><th scope="col">Won value</th></tr></thead><tbody>${list.map((a) => `<tr><th scope="row">${esc(name(a.name))}</th><td>${a.tracked}</td><td>${a.sent}</td><td>${a.won}</td><td>${pct(a.rate)}</td><td>${a.wonValue ? usd(a.wonValue) : "–"}</td></tr>`).join("")}</tbody></table></div>` : "";
  const most = Math.max(1, ...x.stages.map((y) => y.count));
  const monthName = (m) => new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  $("p-reports").innerHTML = `<div class="wrap section">${subnav("reports")}<h1 tabindex="-1">Your bid reports</h1>` + (!all.length ?
    `<div class="empty">${spot("prof")}<div><p>Save postings you're interested in, then mark where each bid stands. Your win rate, money won and more will show up here.</p><a class="btn main" href="#find">Find work</a></div></div>` :
    `<p class="dim">From the ${count(all.length, "posting")} you're tracking in this browser.</p>
    <div class="tiles">
      <div><b>${x.sent}</b><span>Bids sent</span></div>
      <div><b>${pct(x.rate)}</b><span>Win rate${x.decided ? `, ${x.won} of ${x.decided} decided` : ""}</span></div>
      <div><b>${usd(x.wonValue, 1)}</b><span>Won</span></div>
      <div><b>${usd(x.pipeline, 1)}</b><span>Still in play</span></div>
    </div>
    ${!x.decided ? `<p class="flash">When you hear back, mark a bid <b>Won</b> or <b>Not this time</b> to see your win rate.</p>` : ""}
    ${(() => { const need = all.filter((e) => e.stage !== "Passed on it"), none = need.filter((e) => !e.value).length; return none ? `<p class="flash">${none === need.length ? "None of your bids have a price yet." : count(none, "bid") + (none === 1 ? " has" : " have") + " no price yet."} <a href="#saved">Add your price</a> to see dollar totals.</p>` : ""; })()}
    <h2 class="sub">Where your bids stand</h2><div class="bars stand">${x.stages.filter((y) => y.count).map((y) => `<div><span><span>${esc(y.stage)}</span><span>${y.count}${y.value ? " · " + usd(y.value, 1) : ""}</span></span><i style="width:${Math.max(2, y.count / most * 100)}%"></i></div>`).join("")}</div>
    ${table("By agency", x.agencies, (n) => n)}
    ${table("By kind of work", x.kinds, kindName)}
    ${x.clearances.some((c) => c.name) ? table("By clearance", x.clearances, (c) => S.CLEARANCE[c] || c) : ""}
    ${x.months.length ? `<h2 class="sub">By month</h2><div class="scroll"><table><thead><tr><th scope="col">Month</th><th scope="col">Sent</th><th scope="col">Won</th></tr></thead><tbody>${x.months.slice(0, 24).map((m) => `<tr><th scope="row">${esc(monthName(m.month))}</th><td>${m.sent}</td><td>${m.won}</td></tr>`).join("")}</tbody></table></div>` : ""}
    <p class="small dim" style="margin-top:14px">Win rate counts bids marked Won or Not this time. Bids you passed on aren't counted. Sent dates come from when you set a bid to Sent.</p>
    <h2 class="sub">Use your numbers elsewhere</h2><p class="dim" style="margin-top:6px">The spreadsheet opens in Excel, Google Sheets or Numbers, with one row for each posting.</p>
    <p style="margin-top:12px"><button type="button" class="btn main" data-csv>Download a spreadsheet</button></p>`) + `${mover}</div>`;
}
const grow = (t) => { t.style.height = "auto"; t.style.height = Math.min(320, t.scrollHeight + 4) + "px"; };
const badge = () => { $("ns").textContent = saved.size ? " " + saved.size : ""; };
// Every change re-reads what's stored first, so two open tabs never wipe out each other's work.
function storeSaved(id, entry) {
  if (db) { if (entry) saved.set(id, entry); else saved.delete(id); mem.set("saved", [...saved.values()]); write("job-" + id, entry); return true; }
  const now = readSaved(), had = saved.get(id);
  if (entry) now.set(id, entry); else now.delete(id);
  if (!mem.set("saved", [...now.values()])) { toast("This browser is blocking storage or is full, so that wasn't saved."); if (had) now.set(id, had); else now.delete(id); saved = now; return false; }
  saved = now; return true;
}
function refreshSaves(id) {
  badge(); if (openJob === id && !saved.has(id)) document.querySelector("[data-notebox]")?.remove();
  for (const b of document.querySelectorAll("[data-save]")) if (b.dataset.save === id) { const on = saved.has(id); b.setAttribute("aria-pressed", on); b.textContent = b.dataset.words.split("|")[on ? 1 : 0]; b.setAttribute("aria-label", b.getAttribute("aria-label").replace(/^(Remove from saved|Save): /, on ? "Remove from saved: " : "Save: ")); }
}
// A bid with progress, a price or notes is worth a second thought before it goes.
const keepIt = (s) => (s.stage !== STAGES[0] || s.value || s.note) && !confirm("Remove this bid? Its status, price and notes leave your reports too.");
function toggleSave(id) {
  const old = saved.get(id);
  if (old) { if (!keepIt(old)) removeSaved(id); }
  else {
    const r = byId.get(id); if (!r) return;
    const at = new Date().toISOString();
    if (storeSaved(id, { row: Object.fromEntries(KEEP.map((k) => [k, r[k]])), stage: STAGES[0], note: "", at, value: 0, history: [{ s: STAGES[0], at }] })) toast("Saved. Track it in My bids");
  }
  refreshSaves(id);
}
function removeSaved(id, back) {
  const old = saved.get(id); if (!old || !storeSaved(id, null)) return;
  toast("Removed from saved", () => { storeSaved(id, old); refreshSaves(id); if (view() === "saved") drawSaved(); }, back);
}
// Typing in a note. If another tab changed the same note meanwhile, both pieces of writing are kept.
let noteT, pending = null;
const base0 = new Map();        // the note as it was before this box was typed in
const flush = (e2) => {
  clearTimeout(noteT); if (!pending) return;
  const { id, field, value } = pending; pending = null;
  const now = (db ? saved : readSaved()).get(id); if (!now) return;
  let next = value;
  if (field === "note") {
    const was = base0.get(id) ?? "";
    if (now.note !== was && now.note !== value) next = (value.startsWith(was) ? now.note + value.slice(was.length) : bothNotes(now.note, value)).slice(0, 2000);
    base0.set(id, next);
    const box = $("nt-" + id); if (box && box.value !== next) { box.value = next; grow(box); }
  }
  if (field === "value") {
    const p = priceOf(value);
    if (p === null) { if (e2 !== "typing") toast("Couldn't read that price. Type a number, such as 25000 or 25k."); return; }
    next = p;
  }
  const change = { [field]: next };
  if (field === "stage" && next !== now.stage) {
    change.history = [...(now.history || []), { s: next, at: new Date().toISOString() }].slice(-50);
    if (next === "Won") toast("Congratulations on the win!");
  }
  storeSaved(id, { ...now, ...change });
  if (field === "value") { const box = $("vl-" + id); if (box && document.activeElement !== box) box.value = next ? next : ""; }
};
addEventListener("pagehide", flush);
document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); else fresh(); });

// ---------- Skills ----------
function drawSkills() {
  $("myskills").innerHTML = me.skills.map((s) => `<span class="chip">${esc(s)}<button type="button" data-drop="${esc(s)}" aria-label="Remove ${esc(s)}">×</button></span>`).join("");
  const all = me.skills.length ? rows.filter((r) => fitOf(r).fits) : [], can = all.filter((r) => S.canBid(r, me.statuses) !== "no"), off = all.length - can.length;
  const idle = me.skills.filter((s) => { const one = S.fitter({ skills: [s] }); return !rows.some((r) => one(r).fits); });
  $("fitline").innerHTML = !me.skills.length ? "" : (can.length ? `<button type="button" class="btn main" data-fits>See ${count(can.length, "posting")} that fit${can.length === 1 ? "s" : ""}</button>` : `<b>Nothing open fits these yet.</b> New postings arrive every day.`) +
    (off ? `<span class="small dim block">We left out ${off} reserved for other kinds of business.</span>` : "") + (idle.length && rows.length ? `<span class="small dim block">No open postings are mainly about: ${esc(idle.join(", "))}.</span>` : "");
  $("homestate").innerHTML = stateSelect("mystate", me.state, "Anywhere");
  $("statuses").innerHTML = STATUSES.map((k) => `<label><input type="checkbox" value="${k}" ${me.statuses.includes(k) ? "checked" : ""}>${esc(group(k))}</label>`).join("");
}
function changeMe(change) {
  if (!db) me = cleanMe(mem.get("me") || me);
  me = cleanMe({ ...me, ...(typeof change === "function" ? change(me) : change) }); fitOf = S.fitter(me);
  if (!mem.set("me", me) && !db) toast("This browser is blocking storage, so that won't be remembered.");
  if (db) write("me", me);
}
const tidySkill = (s) => s.replace(/\s+/g, " ").replace(/^[\s.;,-]+|[\s.;,-]+$/g, "").slice(0, 60);
const addSkill = (s) => { s = tidySkill(s); if (F.norm(s)) changeMe((m) => ({ skills: m.skills.some((x) => F.norm(x) === F.norm(s)) ? m.skills : [...m.skills, s] })); };

// ---------- Each person's own storage (private to them); this browser when signed out ----------
let queue = Promise.resolve();
const mineDoc = (name) => db.doc("data/users/" + uid + "/" + name);
let truth = new Map();         // what the server last told us, to go back to if a save fails
const write = (name, data) => {
  queue = queue.then(() => (data ? mineDoc(name).set(data) : mineDoc(name).delete())).catch(() => {
    toast("That didn't save. Check your connection and try again.");
    if (!name.startsWith("job-")) return;
    const id = name.slice(4), old = cleanSaved(truth.get(name)); if (old) saved.set(id, old); else saved.delete(id);
    mem.set("saved", [...saved.values()]); refreshSaves(id); if (view() === "saved") drawSaved();
  });
};
async function connect() {
  if (!globalThis.claude?.use) return;
  claude.use("sample").then((s) => { sample = s; if (s && view() === "job") drawJob(openJob); }).catch(() => {});
  const [d, u] = await Promise.all([claude.use("db"), claude.use("user")]).catch(() => []);
  if (!d) return;
  const id = u && await u.id().catch(() => "");
  if (!id) return;
  db = d; uid = id; let first = true;
  db.collection("data/users/" + uid).onSnapshot((s) => {
    if (s.metadata?.fromCache && !s.docs.length) return;
    const docs = truth = new Map(s.docs.map((x) => [x.id, x.data()]));
    if (first) {                // anything saved here before the account connected joins it
      first = false;
      for (const [id, entry] of saved) if (!docs.has("job-" + id)) { docs.set("job-" + id, entry); write("job-" + id, entry); }
      if (!docs.has("me") && (me.skills.length || me.statuses.length || me.state)) write("me", me);
    }
    if (docs.has("me")) { me = cleanMe(docs.get("me")); fitOf = S.fitter(me); mem.set("me", me); }
    saved = new Map([...docs].filter(([k]) => k.startsWith("job-")).map(([, v]) => cleanSaved(v)).filter(Boolean).map((v) => [v.row.id, v]));
    mem.set("saved", [...saved.values()]); badge();
    for (const b of new Set([...document.querySelectorAll("[data-save]")].map((x) => x.dataset.save))) refreshSaves(b);
    if (!document.activeElement?.matches("input,textarea,select") && ["saved", "reports", "skills"].includes(view())) draw();
  }, () => {});
}
addEventListener("storage", (e) => {   // another tab changed something
  if (db || !/^bidscout\.(me|saved)$/.test(e.key || "")) return;
  me = cleanMe(mem.get("me")); fitOf = S.fitter(me); saved = readSaved(); badge();
  for (const b of new Set([...document.querySelectorAll("[data-save]")].map((x) => x.dataset.save))) refreshSaves(b);
  const v = view(), at = document.activeElement;
  if (v === "skills" && !at?.matches("input,select")) drawSkills();
  if (v === "reports") return drawReports();
  if (v !== "saved") return;
  if (!at?.closest?.("#p-saved")) return drawSaved();
  // Someone is using this page: update the boxes in place and leave their cursor alone.
  for (const [id, s] of saved) {
    const n = $("nt-" + id), t = $("st-" + id);
    if (n && !(pending?.id === id && pending.field === "note")) { if (n.value !== s.note) { n.value = s.note; grow(n); } base0.set(id, s.note); }
    if (t && t !== at) t.value = s.stage;
    const p = $("vl-" + id); if (p && p !== at) p.value = s.value || "";
  }
});

// ---------- Loading ----------
const ymd = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
function dress(r) { r.t = S.dueTime(r.due); r.kinds = S.kindsOf(r); r.stage = S.STAGE[r.type]; r.asideG = S.asideOf(r); r.group = F.norm(r.title) + "|" + r.sub; return r; }
let everything = [], checked = 0, loaded = 0, failed = false;
function fresh() {      // closed postings drop off, even in a tab left open for days
  if (!everything.length || Date.now() - checked < 36e5) return;
  if (!local && Date.now() - loaded > 12 * 36e5 && !document.activeElement?.matches("input,textarea,select")) { loaded = Date.now(); load(); return; }
  const before = rows.length; sift(); if (rows.length !== before && view() !== "job" && !document.activeElement?.matches("input,textarea,select")) draw();
}
function sift() {
  const now = checked = Date.now();
  rows = everything.filter((r) => isNaN(r.t) || r.t > now);
  byId = new Map(rows.map((r) => [r.id, r])); bySol = new Map(rows.filter((r) => r.sol).map((r) => [r.sol + "|" + r.dept + "|" + r.sub, r]));
  $("fresh").textContent = feed.sample ? count(rows.length, "made-up posting") : count(rows.length, "open posting") + ", up to date as of " + day(S.dueTime(feed.newest), { month: "long", day: "numeric" });
}
function useFeed(x) {
  feed = x;
  if (x.sample) for (const r of x.rows) if (typeof r.due === "number") {   // made-up postings are dated from today
    const d = new Date(); d.setDate(d.getDate() + r.due); r.due = ymd(d);
    const p = new Date(); p.setDate(p.getDate() + r.posted); r.posted = ymd(p);
  }
  everything = x.rows.map(dress); loaded = Date.now(); failed = false; sift(); F.prepare(rows);
  $("example").hidden = !x.sample;
  drawHome(); route(true);
}
const idb = (mode, run) => new Promise((ok, no) => {
  try {
    const o = indexedDB.open("bidscout", 2);
    o.onupgradeneeded = () => { if (!o.result.objectStoreNames.contains("feed")) o.result.createObjectStore("feed"); };
    o.onerror = () => no(o.error);
    o.onsuccess = () => { const t = o.result.transaction("feed", mode), q = run(t.objectStore("feed")); t.oncomplete = () => ok(q.result); t.onerror = () => no(t.error); };
  } catch (e) { no(e); }
});
function useFull(full, newest) { const m = new Map(), lines = full.map((r) => { const s = S.split(r); m.set(r.id, s.more); return s.line; }); local = m; useFeed({ newest, sample: false, rows: lines }); }
async function loadFile(file) {
  const say = (t) => { $("loadmsg").textContent = t; };
  try {
    const c = S.collector(Date.now(), 2000), dec = new TextDecoder("windows-1252"), size = 4 << 20;
    for (let at = 0; at < file.size; at += size) {
      c.push(dec.decode(await file.slice(at, at + size).arrayBuffer(), { stream: true }));
      say("Reading the file: " + Math.min(100, Math.round((at + size) / file.size * 100)) + "%");
      await new Promise((r) => setTimeout(r));
    }
    const got = c.finish();
    if (!got.rows.length) throw new Error("It has no open postings.");
    S.tag(got.rows); useFull(got.rows, got.newest);
    say("Done. " + count(rows.length, "open posting") + " loaded.");
    idb("readwrite", (s) => s.put({ rows: got.rows, newest: got.newest }, "full")).catch(() => {});
    go({});
  } catch (e) { say("That file didn't work. " + e.message); }
  $("csv").value = "";
}
async function load() {
  let x = null, kept = null;
  try {
    const r = await fetch("data/list.json", { cache: "no-cache" });
    if (r.ok) {
      const rd = r.body.getReader(), dec = new TextDecoder(); let text = "", n = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; text += dec.decode(value, { stream: true }); if (n > 1e6) $("fresh").textContent = "Loading postings: " + (n / 1e6).toFixed(1) + " MB"; }
      x = S.unpack(JSON.parse(text + dec.decode()));
    }
  } catch {}
  if (!x || x.sample) try { kept = await idb("readonly", (s) => s.get("full")); } catch {}
  if (kept?.rows?.length) useFull(kept.rows, kept.newest);
  else if (x) useFeed(x);
else if (!rows.length) { failed = true; $("fresh").textContent = "The postings didn't load."; route(true); }
}

// ---------- Moving between pages ----------
const sorry = `<h1 tabindex="-1">The postings didn't load</h1><p>Check your connection, then <a href="">reload the page</a>.</p>`;
const PAGES = ["home", "find", "guide", "job", "saved", "reports", "skills", "start", "tools"];
function view() { const h = location.hash.slice(1); return h.startsWith("job-") ? "job" : /^find(-|$)/.test(h) ? "find" : h.startsWith("start-") ? "start" : /^guide-[2-4]$/.test(h) ? "guide" : PAGES.includes(h) ? h : "home"; }
function setTitle() {
  const v = view(), t = { home: "", find: f.q || (f.kind && shortKind[f.kind]) || "Find work", guide: "Help me choose", job: jobTitle || "Posting", saved: "My bids", reports: "Bid reports", skills: "My skills", start: "New to government contracts?", tools: "Load postings" }[v];
  document.title = (t ? t.slice(0, 70) + " | " : "") + "Bid Scout";
}
let last = "", lastHash = "";
function draw(focus) {
  const v = view();
  ({
    find() { if (rows.length) f = fromHash(location.hash.slice(1)); $("q-find").value = document.activeElement === $("q-find") ? $("q-find").value : f.q; if (rows.length) drawFind(); else $("heard").innerHTML = failed ? sorry : `<h1 tabindex="-1">Loading postings…</h1>`; },
    guide: drawGuide, job() { drawJob(location.hash.slice(5), focus); }, saved: drawSaved, reports: drawReports, skills: drawSkills, home: drawHome,
    start() { if (location.hash === "#start-set-asides") $("set-asides").open = true; },
  })[v]?.();
}
function route(quiet) {
  const v = view(), h = location.hash.slice(1) || "home", moved = quiet !== true;
  flush(); if (Date.now() - checked > 36e5 && everything.length) sift();
  if (v === "guide" && moved) { if (h === "guide" && last !== "guide") guide = { step: 0, kind: "", state: "", bid: "", days: "" }; guide.step = h === "guide" ? 0 : h.slice(6) - 1; }
  if (v === "find") { if (h !== lastFind) { remember(); recall(h); } lastFind = h; }
  if (["find", "saved", "home", "reports"].includes(v)) lastList = h;
  for (const p of PAGES) $("p-" + p).hidden = p !== v;
  for (const a of document.querySelectorAll("header nav a")) (v === "find" ? a.hash === "#find" : a.hash === "#" + (v === "reports" ? "saved" : v)) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  draw(moved && last !== "");
  setTitle();
  if (!moved) return;
  const back = focusBack[h];
  if (v === "start" && h !== "start") { $("set-asides").querySelector("summary").focus({ preventScroll: true }); $("set-asides").scrollIntoView({ block: "start" }); }
  else {
    scrollTo(0, scroll[h] || 0);
    if (last && v !== "job") { const el = back && document.querySelector(`#p-${v} [data-id="${CSS.escape(back)}"] h2 a, #p-${v} [data-track="${CSS.escape(back)}"] h2 a`); (el || $("p-" + v).querySelector("h1"))?.focus({ preventScroll: true }); }
  }
  last = v; lastHash = h;
}
addEventListener("scroll", () => { const h = location.hash.slice(1) || "home"; if (h === lastHash && view() !== "job") scroll[h] = scrollY; }, { passive: true });
addEventListener("hashchange", () => route());

// ---------- Clicks and typing ----------
let typeT;
for (const form of document.querySelectorAll("form.search")) form.addEventListener("submit", (e) => {
  e.preventDefault(); clearTimeout(typeT);
  const input = form.querySelector("input"), q = input.value.trim();
  if (input.id === "q-home") return go({ q });
  const p = F.parse(q);                              // a place, buyer or business type typed now replaces the old filter
  input.blur(); go({ ...f, q, mine: "", state: p.state || p.city ? "" : f.state, who: p.agencies.length ? "" : f.who, bid: p.aside ? "" : f.bid, stage: p.stage ? "" : f.stage, sort: "" });
});
$("q-find").addEventListener("input", () => { clearTimeout(typeT); typeT = setTimeout(() => { const q = $("q-find").value.trim(), p = F.parse(q); if (view() === "find") stay({ q, mine: q ? "" : f.mine, state: p.state || p.city ? "" : f.state, who: p.agencies.length ? "" : f.who }, true); }, 350); });
function pickFilter(e) { const k = e.target.dataset.f; if (k) stay({ [k]: e.target.value }); }
$("filters").addEventListener("change", pickFilter); $("filters").addEventListener("focusout", () => setTimeout(() => { if (view() === "find" && !$("filters").contains(document.activeElement)) drawFind(); })); $("sortby").addEventListener("change", pickFilter);
document.addEventListener("click", (e) => {
  const b = e.target.closest("button,a"); if (!b) return;
  const d = b.dataset, head = () => $("heard").querySelector("h1")?.focus({ preventScroll: true });
  if (b.matches(".job h2 a, .kept h2 a")) focusBack[location.hash.slice(1) || "home"] = (b.closest("[data-id]")?.dataset.id || b.closest("[data-track]")?.dataset.track);
  if (d.try) go({ q: d.try });
  else if (d.kind) go({ kind: d.kind });
  else if (d.dept) go({ who: "d:" + d.dept });
  else if ("guide" in d) location.hash = "guide";
  else if (d.save) toggleSave(d.save);
  else if ("more" in d) { const y = shown; shown += 20; drawFind(); $("list").querySelectorAll(".job h2 a")[y]?.focus({ preventScroll: true }); }
  else if (d.group) { const id = b.closest("[data-id]").dataset.id; opened.add(d.group); drawFind(); $("list").querySelector(`[data-id="${CSS.escape(id)}"] h2 a`)?.focus({ preventScroll: true }); }
  else if (d.drop1) { stay({ [d.drop1]: "" }); head(); }
  else if ("clear" in d) { stay({ kind: "", who: "", state: "", bid: "", clr: "", days: "", stage: "", mine: "" }); head(); }
  else if ("near" in d) { if ($("nearme").value) { changeMe({ state: $("nearme").value }); drawFind(); head(); } else $("nearme").focus(); }
  else if ("wider" in d) { widerToo = true; drawFind(); head(); }
  else if ("unplaced" in d) { unplacedToo = true; drawFind(); head(); }
  else if (d.instead) { const [from, to] = d.instead.split("|"); go({ ...f, q: f.q.replace(new RegExp(from, "i"), to) }); }
  else if ("pick" in d) { guide[GUIDE[guide.step].key] = d.pick; if (guide.step < GUIDE.length - 1) { scroll["guide-" + (guide.step + 2)] = 0; location.hash = "guide-" + (guide.step + 2); } else finishGuide(); }
  else if ("back" in d) location.hash = guide.step > 1 ? "guide-" + guide.step : "guide";
  else if ("finish" in d) finishGuide();
  else if ("fits" in d) go({ mine: "1" });
  else if (d.skill) {
    if (b.getAttribute("aria-pressed") === "true") {
      const same = me.skills.filter((s) => F.norm(s) === F.norm(d.skill));
      if (same.length) changeMe((m) => ({ skills: m.skills.filter((s) => F.norm(s) !== F.norm(d.skill)) }));
      const by = me.skills.find((s) => S.sameSkill(s, d.skill)); if (by) toast(`Still ticked because your list has “${by}”. You can change that in My skills.`);
    } else addSkill(d.skill);
    const all = [...b.closest("ul").querySelectorAll("button")], have = fitOf({ title: "", blurb: "", tags: "", psc: "", naics: "", kT: " ", kS: " ", kB: " ", kW: " ", skills: all.map((x) => x.dataset.skill) }).have;
    for (const x of all) { const on = have.includes(x.dataset.skill); x.setAttribute("aria-pressed", on); x.textContent = on ? "✓ I have this" : "I have this"; }
    $("tally").textContent = `You have ${have.length} of ${all.length}.`;
  }
  else if (d.iam) { changeMe((m) => ({ statuses: [...new Set([...m.statuses, d.iam])] })); drawJob(openJob, true); }
  else if ("read" in d) { b.disabled = true; readNow(openJob).finally(() => { b.disabled = false; }); }
  else if ("copy" in d) navigator.clipboard.writeText(location.href).then(() => toast("Link copied"), () => toast("Copy the link from your address bar"));
  else if (d.drop) { const old = me.skills; changeMe((m) => ({ skills: m.skills.filter((s) => s !== d.drop) })); drawSkills(); $("newskill").focus(); toast("Removed “" + d.drop + "”", () => { changeMe({ skills: old }); drawSkills(); }, () => $("newskill")); }
  else if ("tab" in d) { savedView = d.tab; drawSaved(); $("p-saved").querySelector(`[data-tab="${CSS.escape(d.tab)}"]`)?.focus(); }
  else if ("remove" in d) {
    flush(); if (keepIt(saved.get(b.closest("[data-track]").dataset.track) || { stage: STAGES[0] })) return;
    const row = b.closest("[data-track]"), near = (row.nextElementSibling || row.previousElementSibling)?.dataset.track;
    const back = () => $("p-saved").querySelector(`[data-track="${CSS.escape(near || "")}"] [data-remove]`) || $("p-saved").querySelector("h1");
    removeSaved(row.dataset.track, back); drawSaved(); (e.detail === 0 && $("undo") ? $("undo") : back()).focus({ preventScroll: true });
  }
  else if ("export" in d) { flush(); const t = JSON.stringify({ app: "bidscout", me, saved: [...saved.values()] }); navigator.clipboard.writeText(t).then(() => toast("Copied. Paste it into this box on your other device."), () => { const box = b.closest(".mover").querySelector(".imp"); box.value = t; box.select(); toast("Copy the text in the box"); }); }
  else if ("import" in d) takeIn(b.closest(".mover").querySelector(".imp").value)
  else if ("csv" in d) {
    flush(); const list = [...saved.values()].sort((a, b) => (a.at < b.at ? -1 : 1));
    const url = URL.createObjectURL(new Blob([S.toCsv(list)], { type: "text/csv;charset=utf-8" })), a = document.createElement("a");
    a.href = url; a.download = "bid-scout-bids-" + ymd(new Date()) + ".csv"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast("Spreadsheet downloaded");
  }
  else if (d.swap) {
    flush(); const id = b.closest("[data-track]").dataset.track, s = saved.get(id), r = byId.get(d.swap), had = saved.get(d.swap);
    if (s && r && storeSaved(d.swap, { ...(had ? mergeSaved(had, s) : s), row: Object.fromEntries(KEEP.map((k) => [k, r[k]])) })) {
      storeSaved(id, null); drawSaved();
      const to = () => $("p-saved").querySelector(`[data-track="${CSS.escape(d.swap)}"] h2 a`) || $("p-saved").querySelector("h1");
      toast("Switched to the new version. Your notes came with it.", () => { storeSaved(id, s); storeSaved(d.swap, had || null); drawSaved(); }, to); to().focus({ preventScroll: true });
    }
  }
});
$("addskill").addEventListener("submit", (e) => { e.preventDefault(); for (const s of $("newskill").value.split(/[,;\n]/)) addSkill(s); $("newskill").value = ""; drawSkills(); });
$("statuses").addEventListener("change", () => { changeMe({ statuses: [...$("statuses").querySelectorAll(":checked")].map((x) => x.value) }); const id = document.activeElement?.value; drawSkills(); $("statuses").querySelector(`[value="${CSS.escape(id || "")}"]`)?.focus(); });
$("homestate").addEventListener("change", (e) => { changeMe({ state: e.target.value }); toast(e.target.value ? stateName(e.target.value) + " jobs will come first" : "Showing jobs from anywhere"); });
function track(e) {
  const id = e.target.closest("[data-track]")?.dataset.track; if (!saved.has(id)) return;
  const field = e.target.tagName === "SELECT" ? "stage" : e.target.tagName === "INPUT" ? "value" : "note";
  if (field === "note") { grow(e.target); if (!base0.has(id)) base0.set(id, saved.get(id).note); }
  if (pending && (pending.id !== id || pending.field !== field)) flush();
  pending = { id, field, value: e.target.value }; clearTimeout(noteT);
  if (e.type === "change") flush(); else noteT = setTimeout(() => flush(field === "value" ? "typing" : ""), 400);
}
$("p-saved").addEventListener("input", track); $("p-saved").addEventListener("change", track);
$("narrow").addEventListener("click", () => { const on = $("filters").classList.toggle("show"); $("narrow").setAttribute("aria-expanded", on); drawFind(); });
$("skip").addEventListener("click", (e) => { e.preventDefault(); $("main-top").focus(); });
$("csv").addEventListener("change", () => { const file = $("csv").files[0]; if (file) loadFile(file); });
addEventListener("claude:export", (e) => e.detail.setRows("#list", result.map((r) => ({ Title: r.title, Buyer: buyer(r), Where: place(r), "Who can bid": r.asideG === "open" ? "Any business" : lowerGroup(r.asideG), Due: r.due, Summary: r.blurb, "Baseline skills": r.skills.join(", "), "Security clearance": clrName(r.clr) || "None mentioned", Saved: saved.get(r.id)?.stage || "" }))));

// On GitHub Pages, the credit links to the code.
const gh = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i), repo = location.pathname.split("/")[1];
if (gh && /^[\w.-]+$/.test(repo)) $("repo").innerHTML = `. <a href="https://github.com/${gh[1]}/${repo}">See how it's built</a>`;

badge(); drawHome(); route(); load(); connect();
}
