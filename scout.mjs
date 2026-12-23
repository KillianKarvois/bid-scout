// The daily robot. GitHub runs this once a day:
//   1. downloads SAM.gov's official public file of contract opportunities (no key needed)
//   2. keeps the ones still open
//   3. has a free AI (Google Gemini) read each new one, once, and write a summary and baseline skills
//   4. writes the website into the "site" folder, and digest.md if profile.json lists skills
import { createReadStream } from "node:fs";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import "./search.js";
import "./core.js";

// ---- Settings you can change ----
const MODEL = "gemini-3.5-flash-lite";                         // free, with a limit on requests per day
const PER_REQUEST = 8;                                         // postings the AI reads in each request
const PAUSE = Number(process.env.PAUSE || 6500);               // milliseconds between requests (the free limit is about 10 a minute)
const READ_MINUTES = 35;                                       // stop reading after this long and carry on tomorrow
const MAX_IN_DIGEST = 15;
const SOURCE =
  "https://sam.gov/api/prod/fileextractservices/v1/api/download/Contract%20Opportunities/datagov/ContractOpportunitiesFullCSV.csv?privacy=Public";

const S = globalThis.Scout;
const KEY = (process.env.GEMINI_API_KEY || "").trim();                       // comes from GitHub Secrets, never from a file
const API = process.env.GEMINI_URL || "https://generativelanguage.googleapis.com";
const SITE = (process.env.SITE_URL || "").replace(/\/$/, "");
const local = process.argv[2];                                 // for testing:  node scout.mjs some-file.csv
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function retry(job, tries, pause) {
  for (let i = 1; ; i++) {
    try { return await job(); }
    catch (error) {
      if (i >= tries || error.final) throw error;
      console.log(`Try ${i} failed (${error.message}). Trying again.`);
      await wait(pause);
    }
  }
}

// ---- 1 and 2: the opportunities ----
const words = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()) : []);
const profile = await readFile("profile.json", "utf8").then(JSON.parse).then((p) => ({ skills: words(p?.skills), statuses: words(p?.statuses) })).catch((e) => {
  console.log(`::warning::profile.json couldn't be read, so there's no digest today. ${e.message}`);
  return { skills: [], statuses: [] };
});

const { rows, seen, newest } = await retry(async () => {
  let stream;
  if (local) stream = createReadStream(local);
  else {
    const reply = await fetch(SOURCE, { headers: { "User-Agent": "bid-scout (one download a day)" } });
    if (!reply.ok) throw new Error(`SAM.gov answered ${reply.status}`);
    stream = reply.body;
  }
  const c = S.collector(), decoder = new TextDecoder("windows-1252");
  for await (const chunk of stream) c.push(decoder.decode(chunk, { stream: true }));
  return c.finish();
}, local ? 1 : 3, 60000);
console.log(`Read ${seen} notices. ${rows.length} are open. Newest was posted ${newest}.`);
S.tag(rows);
// If the file came through broken, stop here so yesterday's site stays up.
if (!local && rows.length < 500) throw new Error("Too few open notices; the download looks incomplete.");

// ---- 3: AI readings ----
// Readings from earlier runs are kept on the live site, so nothing is read twice.
let old = {}, before = null;                                   // before: yesterday's list of postings
if (SITE) {
  old = await retry(async () => {
    const reply = await fetch(`${SITE}/data/readings.json`, { cache: "no-store" });
    if (reply.status === 404) {
      // Normal on the very first run. If a site is already up, stop: publishing now would erase its readings.
      const home = await fetch(`${SITE}/data/list.json`, { cache: "no-store" });
      if (home.ok) throw new Error("The live site is up but its AI readings are missing");
      return {};
    }
    if (!reply.ok) throw new Error(`The live site answered ${reply.status}`);
    return reply.json();
  }, 4, 15000);
  before = await fetch(`${SITE}/data/list.json`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => (j && !j.sample ? S.unpack(j).rows : null)).catch(() => null);
}
// A file that is much smaller than yesterday's is probably incomplete.
if (before && rows.length < before.length * 0.6 && !process.env.ALLOW_SMALLER)
  throw new Error(`Only ${rows.length} open postings, down from ${before.length}. The download looks incomplete, so the site was left as it is.`);
const readings = {};
for (const r of rows) { const a = S.tidy(old[r.id]); if (a) readings[r.id] = a; }
// Keep readings for postings that are missing today but still open yesterday, in case SAM.gov's file was cut short.
for (const r of before || []) if (!readings[r.id] && !(S.dueTime(r.due) < Date.now())) { const a = S.tidy(old[r.id]); if (a) readings[r.id] = a; }
console.log(`${Object.keys(readings).length} were already read.`);

// Google has more than one way of asking for structured answers. If one is refused, try the next.
const FORMATS = [
  { responseMimeType: "application/json", responseJsonSchema: S.MANY },
  { responseFormat: { text: { mimeType: "APPLICATION_JSON", schema: S.MANY } } },
  { responseFormat: { text: { mimeType: "application/json", schema: S.MANY } } },
];
let format = 0, settled = false;                               // settled: Google has accepted this format, so stay with it
async function read(group) {
  const used = format;
  const reply = await fetch(`${API}/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": KEY },
    body: JSON.stringify({
      contents: [{ parts: [{ text: S.askMany(group) }] }],
      generationConfig: FORMATS[used],
    }),
    signal: AbortSignal.timeout(120000),
  });
  if (!reply.ok) {
    const text = await reply.text(), error = new Error(`The AI answered ${reply.status}: ${text.replace(/\s+/g, " ").slice(0, 300)}`);
    // Today's free allowance is used up, or the key or model name is wrong: stop until tomorrow.
    error.stop = [401, 403, 404].includes(reply.status) || /PerDay|API key|API_KEY/i.test(text);
    error.busy = reply.status === 429 || reply.status >= 500;
    if (reply.status === 400 && !error.stop) {
      if (!settled && format === used && used + 1 < FORMATS.length) format++;
      if (used < format) error.busy = true; else error.bad = true;
    }
    throw error;
  }
  settled = true;
  const answer = (await reply.json()).candidates?.[0], text = (answer?.content?.parts || []).map((p) => p.text || "").join("");
  if (!text) throw new Error(`The AI gave no answer (${answer?.finishReason || "blocked"})`);
  const list = JSON.parse(text.replace(/^\s*```(?:json)?|```\s*$/g, "")).readings;
  let n = 0;
  for (const x of Array.isArray(list) ? list : []) {
    const r = group.find((g) => S.code(g) === x?.id), a = S.tidy(x);   // the id must match, so a summary can't land on the wrong posting
    if (r && a && !readings[r.id]) { readings[r.id] = a; n++; }
  }
  if (!n) throw new Error("The AI's answer had no usable readings");
  return n;
}

if (KEY && !/^[\x21-\x7e]+$/.test(KEY)) console.log("::error::GEMINI_API_KEY has a space, line break or odd character in it. Copy the key again and replace the secret.");
else if (KEY) {
  // Newest first, skipping anything that closes within a day.
  const queue = rows.filter((r) => !readings[r.id] && !(S.dueTime(r.due) - Date.now() < S.DAY)).sort((a, b) => (a.posted < b.posted ? 1 : -1));
  const waiting = queue.length, end = Date.now() + READ_MINUTES * 60000, running = new Set();
  let done = 0, failed = 0, bad = 0, slow = false, stopped = "", lastError = "";
  while ((queue.length || running.size) && !stopped && Date.now() < end) {
    if (!queue.length) { await Promise.race(running); continue; }   // a request still running may hand its postings back
    const group = queue.splice(0, PER_REQUEST);
    const job = read(group).then((n) => { done += n; slow = false; }, (error) => {
      slow = true; lastError = error.message;
      if (++failed <= 5) console.log(`A request failed: ${error.message}`);
      if (error.stop || (error.bad && ++bad >= 3) || failed > 30) stopped = error.message;
      else if (error.busy) queue.push(...group);               // try these again later in the run
    }).finally(() => running.delete(job));
    running.add(job);
    await wait(slow ? PAUSE * 2 : PAUSE);
  }
  await Promise.all(running);
  console.log(`The AI read ${done} new postings. ${waiting - done} are still waiting and will be read on the next runs.`);
  if (!stopped && !done && failed) stopped = lastError;
  if (stopped) console.log(done ? `::notice::AI reading stopped for today. ${stopped}` : `::error::The AI read nothing today, so new postings have no summaries. ${stopped}`);
} else console.log("::warning::No GEMINI_API_KEY secret, so new postings show typical skills in place of an AI reading.");

// ---- 4: the website ----
await rm("site", { recursive: true, force: true });
await mkdir("site/data/d", { recursive: true });
for (const file of ["index.html", "app.js", "search.js", "core.js", "profile.json"]) await cp(file, `site/${file}`);
const lines = [], shards = {};
for (const r of rows) {
  const { line, more } = S.split(r, readings[r.id]);
  lines.push(line);
  (shards[S.shardOf(r.id)] ||= {})[r.id] = more;
}
await writeFile("site/data/list.json", S.pack({ updated: new Date().toISOString(), newest, rows: lines }));
for (const s in shards) await writeFile(`site/data/d/${s}.json`, JSON.stringify(shards[s]));
await writeFile("site/data/readings.json", JSON.stringify(readings));

// ---- Digest: only if profile.json lists skills ----
globalThis.Find.prepare(lines);
const fit = S.fitter(profile), known = new Set((before || []).map((r) => r.id));
const matches = (before ? lines.filter((r) => !known.has(r.id)) : lines.filter((r) => r.posted === newest)).map((r) => ({ r, f: fit(r) }))
  .filter((x) => x.f.score >= 5 && S.canBid(x.r, profile.statuses) !== "no").sort((a, b) => b.f.score - a.f.score);
// Text from SAM.gov is shown as plain words: no links, mentions or formatting of its own.
const safe = (s) => String(s).replace(/&/g, "&amp;").replace(/[\\`*_{}[\]<>()#+!|~]/g, "\\$&").replace(/[@:]/g, "$&\u200b").replace(/www/gi, "w\u200bww");
let text = matches.slice(0, MAX_IN_DIGEST).map(({ r, f }) => {
  const t = S.dueTime(r.due);
  const due = isNaN(t) ? "no deadline listed" : `due ${new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" })}`;
  return `### [${safe(r.title)}](${SITE}/#job-${encodeURIComponent(r.id)})\n${safe(r.sub || r.dept)} · ${due}\n\n${safe(r.blurb)}\n\nYou have ${f.have.length} of ${r.skills.length} baseline skills: ${safe(r.skills.join(", "))}`;
}).join("\n\n");
if (text) text += matches.length > MAX_IN_DIGEST ? `\n\nPlus ${matches.length - MAX_IN_DIGEST} more on the site.\n` : "\n";
await writeFile("digest.md", text);
console.log(profile.skills.length ? `${matches.length} new matches for the digest.` : "No skills in profile.json yet, so no digest.");
