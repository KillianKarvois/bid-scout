# Bid Scout

A website that finds open federal contracts from SAM.gov and explains each one in plain English.

- **Search in your own words.** "Boat repair for the coast guard" works, and so do nicknames, abbreviations and typos.
- **Every posting is explained.** An AI writes a short summary and lists the baseline skills a business should have before applying.
- **Visitors build their own skills list** by pressing "I have this" on a posting. It stays in their browser.
- **Filter by security clearance.** Each posting is tagged No clearance mentioned, Secret, Top Secret, TS/SCI, or "level not stated", read from its wording. Visitors can also ask for the work they can do holding a given level.
- **Track bids and see reports.** Under My bids, visitors set where each saved posting stands, add their price and notes, and get a Reports page: win rate, money won, money still in play, and breakdowns by agency, kind of work, clearance and month. They can download it all as a spreadsheet. Everything stays in their own browser.
- **It refreshes itself.** A GitHub Action downloads SAM.gov's public file every morning and rebuilds the site.

## Set it up

1. **Make the repository.** In GitHub Desktop, choose **File → New repository** and name it `bid-scout`.
2. **Add the files.** Open the unzipped `bid-scout` folder and copy everything *inside* it into the new repository's folder, including the hidden `.github` folder. (On a Mac, press Cmd+Shift+. to see hidden files.) `.github`, `index.html` and `README.md` should sit side by side at the top level.
3. **Publish it.** In GitHub Desktop, write a short summary, click **Commit to main**, then **Publish repository**. Untick **Keep this code private**, because free accounts can only host sites from public repositories. GitHub may email you that a run failed. That's expected until step 4 is done.
4. **Turn on the site.** On github.com, open the repository's **Settings → Pages** and set **Source** to **GitHub Actions**.
5. **Add the free AI key.** Get a key at [Google AI Studio](https://aistudio.google.com/apikey) and don't turn on billing for it. Then open **Settings → Secrets and variables → Actions → New repository secret**, name it `GEMINI_API_KEY` and paste the key. Never put the key in a file.
6. **Run it.** Open **Actions → Bid Scout → Run workflow**. The first run takes about 40 minutes, because the AI reads as many postings as it can.

**How to tell it worked:** the run has a green check, and inside it the step "Get today's postings and have the AI read the new ones" says both `Read … notices` and `The AI read … new postings` with numbers above zero. If the AI number is zero, a red message says why.

Your site is at `https://YOUR-USERNAME.github.io/bid-scout/`.

**Updating later:** copy the new files over the old ones, commit and push. The site rebuilds itself and keeps the AI summaries it already has.

Without a key the site still works. Postings then show the start of the original text and skills that are typical for that kind of work.

## What it costs

Nothing. GitHub hosts public sites and runs their daily jobs for free, and the AI uses Google's free allowance.

That allowance is limited (about 500 requests a day in late 2026, and Google can change it). The robot reads eight postings per request, newest first, and keeps every result, so each posting is read once however many people visit. The backlog takes roughly one to two weeks to clear on the first go. After that, only new postings need reading. When the allowance runs out, the robot stops and carries on the next day.

Google may use text sent on its free tier to improve its products. Only public SAM.gov postings are sent, never anything about visitors.

## How it works

| File | Job |
| --- | --- |
| `scout.mjs` | The daily robot: download, AI reading, build |
| `core.js` | Reads SAM.gov's file, holds the AI's instructions, compares skills |
| `search.js` | Plain-language search: agency nicknames, places, synonyms, typos |
| `app.js`, `index.html` | The website |
| `profile.json` | Optional. Add skills here, such as `"skills": ["roofing"]`, and the robot opens an issue with new matches. This file and those issues are public |
| `data/` | Made-up postings, used only until real data arrives |
| `test.mjs` | Checks: `node --test` |

To teach the search a new nickname or kind of work, add it to `AGENCIES` or `TRADES` at the top of `search.js`. To change what the AI is asked, edit `ask` in `core.js`.

## Good to know

- **Clearance tags are a best guess.** SAM.gov has no clearance field, so the robot looks for wording like "TS/SCI", "Top Secret", "Secret clearance", "DD-254" and "facility clearance" in each posting, and in the AI's list of requirements. It skips phrases like "no clearance required" and "Secret Service". The real requirement is in the attachments, and the site says so. To change what counts, edit `clearance` in `core.js`.
- **Bid tracking is private to each visitor.** Saved postings, prices, notes and reports live in their browser, so nothing reaches you or GitHub. Clearing the browser's data erases them, which is why My bids offers a backup and a spreadsheet download. Accounts that sync between devices would need a database and a sign-in, which this free setup doesn't have.

- If a download looks incomplete, the robot stops and leaves yesterday's site up. If the number of open postings really did fall by 40% or more, add the line `ALLOW_SMALLER: "1"` in `scout.yml`, right under the `GEMINI_API_KEY` line, for one run.
- SAM.gov updates its file once a day, so today's postings appear tomorrow.
- It uses the public file on purpose. SAM.gov's terms don't allow scraping its website.
- The AI reads each posting's description, not its attachments.
- GitHub pauses schedules after 60 days with no commits. The last step of the workflow is there to prevent that. If GitHub emails you that the schedule was paused anyway, press **Enable workflow** on the Actions page.
- GitHub Pages has a soft limit of 100 GB of traffic a month. If the site gets very popular, or you start charging for it, move it to another host. GitHub Pages isn't meant for running a business.

## Credits

Designed and directed by Killian. Built with AI coding tools. Not affiliated with GSA or SAM.gov.
