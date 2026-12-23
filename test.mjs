// Run with:  node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import "./search.js";
import "./core.js";
const S = globalThis.Scout, F = globalThis.Find;

const HEAD = ["NoticeId", "Title", "Sol#", "Department/Ind.Agency", "Sub-Tier", "PostedDate", "Type", "SetASideCode", "PopState", "ResponseDeadLine", "NaicsCode", "Active", "Description"];
const NOW = Date.parse("2026-12-22T12:00:00Z");
const base = { "Department/Ind.Agency": "DEPT OF DEFENSE", PostedDate: "2026-12-20 10:00:00.000-05", Type: "Solicitation", ResponseDeadLine: "2027-01-15T12:00:00-05:00", NaicsCode: "541512", Active: "Yes" };
const line = (o) => HEAD.map((h) => '"' + String({ ...base, ...o }[h] ?? "").replace(/"/g, '""') + '"').join(",") + "\n";
function read(list, size = 7) {                 // feed it in tiny pieces, like a slow download
  const c = S.collector(NOW), text = HEAD.join(",") + "\n" + list.map(line).join("");
  for (let i = 0; i < text.length; i += size) c.push(text.slice(i, i + size));
  return c.finish().rows;
}

test("handles quotes, commas and line breaks inside a field", () => {
  const [r] = read([{ NoticeId: "a", Title: 'Pump, "large"\nmodel' }]);
  assert.equal(r.title, 'Pump, "large" model');
});
test("keeps only the latest version of an amended notice", () => {
  const r = read([{ NoticeId: "new", "Sol#": "X-12345" }, { NoticeId: "old", "Sol#": "X-12345", PostedDate: "2026-12-01 10:00:00.000-05" }]);
  assert.deepEqual(r.map((x) => [x.id, x.n]), [["new", 2]]);
});
test("drops closed notices, and older versions of them", () => {
  assert.equal(read([{ NoticeId: "a", "Sol#": "X-12345", ResponseDeadLine: "2026-12-21T12:00:00-05:00" }, { NoticeId: "b", "Sol#": "X-12345", PostedDate: "2026-12-01 10:00:00.000-05" }]).length, 0);
});
test("skips inactive notices and awards", () => {
  assert.equal(read([{ NoticeId: "a", Active: "No" }, { NoticeId: "b", Type: "Award Notice" }]).length, 0);
});
test("repairs garbled punctuation", () => {
  assert.equal(S.clean("don\u00e2\u20ac\u2122t"), "don’t");
  assert.equal(S.clean("Caf\u00e9"), "Café");
});
const heard = (t) => { const q = F.parse(t); return [q.agencies.map((a) => a.label).join(), q.state, q.terms.map((x) => x.say).join(" ")]; };
const post = (o) => ({ id: "x", dept: "", sub: "", office: "", city: "", state: "", naics: "", psc: "", blurb: "", tags: "", skills: [], ai: 0, sol: "", asideG: "open", ...o });
const find = (rows, t) => { rows = rows.map(post); F.prepare(rows); return F.run(rows, F.parse(t), (r, s) => S.canBid(r, s) === "yes").hits.sort((a, b) => b.rank - a.rank).map((h) => h.r.title); };

test("one bad date can't break the newest date", () => {
  const c = S.collector(NOW); c.push(HEAD.join(",") + "\n" + line({ NoticeId: "a", PostedDate: "and other terms" }) + line({ NoticeId: "b" }));
  assert.equal(c.finish().newest, "2026-12-20");
});
test("unrelated postings numbered TBD stay separate", () => {
  assert.equal(read([{ NoticeId: "a", "Sol#": "TBD" }, { NoticeId: "b", "Sol#": "TBD" }]).length, 2);
});
test("search understands places, buyers and typos", () => {
  F.prepare([post({ city: "Norfolk", state: "VA" })]);
  assert.deepEqual(heard("boat repair for the coast gaurd in virginia"), ["Coast Guard", "VA", "boat"]);
  assert.deepEqual(heard("office cleaning near me"), ["", "", "cleaning"]);
  assert.deepEqual(heard("cleaning md"), ["", "MD", "cleaning"]);
  assert.deepEqual(heard("VA nurses"), ["Veterans Affairs", "", "nurses"]);
  assert.deepEqual(heard("roofing VA"), ["", "VA", "roofing"]);
  assert.equal(F.parse("Norfolk, VA").city, "norfolk");
  assert.deepEqual(heard("custom software"), ["", "", "custom software"]);
  assert.deepEqual(heard("jobs at the department of energy"), ["Energy", "", ""]);
});
test("search finds the trade, however it is worded", () => {
  const rows = [{ title: "Custodial services", psc: "S201" }, { title: "Fluid pressure regulating valve", psc: "4820" }, { title: "Architect-engineer services", psc: "C1AZ" }, { title: "Main diesel engine overhaul", psc: "J028" }, { title: "Paper", psc: "7510" }];
  assert.deepEqual(find(rows, "office cleaning"), ["Custodial services"]);
  assert.deepEqual(find(rows, "limpieza"), ["Custodial services"]);
  assert.deepEqual(find(rows, "valves"), ["Fluid pressure regulating valve"]);
  assert.deepEqual(find(rows, "engine repair"), ["Main diesel engine overhaul"]);
  assert.deepEqual(find(rows, "4820"), ["Fluid pressure regulating valve"]);
  assert.deepEqual(find(rows, "dog grooming"), []);
});
test("it widens to the state instead of coming up empty", () => {
  const rows = [post({ title: "Roof repair", psc: "Z1AA", naics: "238160", city: "Richmond", state: "VA" }), post({ title: "Laptops", psc: "7B22", city: "Norfolk", state: "VA" })];
  F.prepare(rows);
  const f = F.run(rows, F.parse("roofing norfolk"), () => true);
  assert.equal(f.where, "state"); assert.equal(f.hits[0].r.city, "Richmond");
});
test("who can bid", () => {
  assert.equal(S.canBid({ aside: "" }, []), "yes");
  assert.equal(S.canBid({ aside: "SBA" }, ["sdvosb"]), "yes");
  assert.equal(S.canBid({ aside: "8A" }, ["sdvosb"]), "no");
  assert.equal(S.canBid({ aside: "8A" }, []), "ask");
});
test("titles are made readable", () => {
  assert.equal(S.niceTitle("48--VALVE,REGULATING,FLUID PRESSURE"), "Fluid pressure regulating valve");
  assert.equal(S.niceTitle("S201--Janitorial Services - CBOC HOUSTON"), "Janitorial Services - CBOC Houston");
  assert.equal(S.niceTitle("REPLACE CHILLER, BLDG 214, NORFOLK"), "Replace Chiller, Bldg 214, Norfolk");
});
test("skills compare by trade, not by spelling", () => {
  assert.ok(S.sameSkill("office cleaning", "Commercial cleaning"));
  assert.ok(S.sameSkill("diesel engine repair", "Marine diesel repair"));
  assert.ok(!S.sameSkill("Translation", "Transport or fleet operations"));
  assert.ok(!S.sameSkill("data entry", "Data analysis"));
});
test("a malformed AI reading is thrown away", () => {
  assert.equal(S.tidy({ summary: "Hi" }), null);
  assert.equal(S.tidy(null), null);
  assert.equal(S.tidy({ summary: "Hi", skills: ["Roofing", 7], level: "x" }).skills.length, 1);
});
test("reads the clearance level from the posting's words", () => {
  const c = S.clearance;
  assert.equal(c("Contractor personnel must hold an active TS/SCI clearance."), "sci");
  assert.equal(c("All personnel shall possess a Top Secret clearance."), "ts");
  assert.equal(c("Requires a DOE Q clearance."), "ts");
  assert.equal(c("Work is classified at the SECRET level. A DD-254 applies."), "s");
  assert.equal(c("A DD Form 254 will be issued. Facility clearance required."), "u");
  assert.equal(c("No security clearance is required for this effort."), "");
  assert.equal(c("Access to classified information will not be required."), "");
  assert.equal(c("U.S. Secret Service needs janitorial services. Protect trade secrets."), "");
  assert.equal(c("Unclassified work only. Customs clearance and vegetation clearance of 10 feet."), "");  // A "not required" phrase sets aside only itself, not the requirement that follows.
  assert.equal(c("Contractors will not be required to have a security clearance, but must have a Secret clearance to enter."), "s");
  assert.equal(c("Offerors that do not hold a Top Secret facility clearance will be ineligible."), "ts");
  assert.equal(c("No work will begin until personnel obtain a Top Secret clearance."), "ts");
  assert.equal(c("Secret clearance not required."), "");
  assert.equal(c("Clearance Required: None"), "");
  assert.equal(c("Top Secret clearance: N/A"), "");
  assert.equal(c("Clearance Level: TS"), "ts");
  assert.equal(c("TS-SCI required"), "sci");
});
test("finds a clearance even near the end of a long description", () => {
  const [r] = read([{ NoticeId: "a", Description: "Network support. ".repeat(400) + "All staff need a Secret clearance." }]);
  assert.ok(r.desc.length <= 4000); assert.equal(r.clr, "s");
  assert.equal(S.split(r, { summary: "x", skills: ["y"], musts: ["TS/SCI clearance"] }).line.clr, "sci");
});
test("clearance filter: what someone holding a level can do", () => {
  assert.ok(S.clearedFor("", "s")); assert.ok(S.clearedFor("s", "ts")); assert.ok(!S.clearedFor("ts", "s")); assert.ok(!S.clearedFor("u", "ts")); assert.ok(S.clearedFor("u", "sci"));
});
test("bid reports add up", () => {
  const row = (dept, clr = "") => ({ id: "x", title: "T", dept, sub: "", psc: "S201", naics: "", aside: "", clr });
  const e = [
    { row: row("Army", "s"), stage: "Won", value: 1000, at: "2026-10-01T00:00:00Z", history: [{ s: "Thinking about it", at: "2026-10-01T00:00:00Z" }, { s: "Sent", at: "2026-10-05T00:00:00Z" }, { s: "Won", at: "2026-11-02T00:00:00Z" }] },
    { row: row("Army"), stage: "Not this time", value: 500, at: "2026-10-01T00:00:00Z", history: [] },
    { row: row("Navy"), stage: "Sent", value: 250, at: "2026-11-01T00:00:00Z", history: [{ s: "Sent", at: "2026-11-03T00:00:00Z" }] },
    { row: row("Navy"), stage: "Passed on it", value: 0, at: "2026-11-01T00:00:00Z", history: [] },
    { row: row("GSA"), stage: "Writing a bid", value: 0, at: "2026-12-01T00:00:00Z", history: [] },
  ];
  const x = S.report(e);
  assert.equal(x.sent, 3); assert.equal(x.won, 1); assert.equal(x.rate, 0.5); assert.equal(x.wonValue, 1000); assert.equal(x.pipeline, 250);
  assert.deepEqual(x.agencies[0], { name: "Army", tracked: 2, sent: 2, won: 1, lost: 1, rate: 0.5, wonValue: 1000, open: 0 });
  assert.deepEqual(x.months.find((m) => m.month === "2026-11"), { month: "2026-11", sent: 1, won: 1 });
  const csv = S.toCsv([{ ...e[0], note: '=HYPERLINK("x"), "quoted"' }]);
  assert.match(csv, /Secret/); assert.match(csv, /"'=HYPERLINK\(""x""\), ""quoted"""/); assert.match(csv, /2026-10-05/);
});
