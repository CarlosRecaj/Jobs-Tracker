# Copy-Paste AI Prompts

Ready-to-use prompts that work with **any** AI assistant (Claude, ChatGPT, Gemini, Cursor, Codex, Antigravity, etc.).

- **If your AI has access to this folder** (coding agent / IDE), it can read `AGENTS.md` automatically and update files directly.
- **If you are using a web chat AI**, paste the relevant files alongside the prompt and import the JSON output using the dashboard's **Import JSON** button.

---

## 1. Personalize the Entire Tracker From Your CV

```text
Read AGENTS.md, profile.md, and dashboard/config.js.
Here is my resume / background:

[PASTE YOUR CV OR LINKEDIN SUMMARY HERE]

My preferences:
- Target roles / tracks: [e.g. Data Science, Backend Engineering, Product Management]
- Target locations (Local vs International/Remote): [e.g. Local: Madrid | International: EU / Remote]
- Start window: [e.g. Immediate / Q3 2027]
- Experience level / contract type: [e.g. Full-time, 0-2 YoE, no internships]

Please:
1. Update profile.md (remove all placeholder brackets).
2. Update dashboard/config.js (title, subtitle, defaultStartWindow, tracks, regions, and showMap/mapHubs if needed).
3. Suggest 15-20 target companies for companies.md and watchlist.md with official career portal URLs.
```

---

## 2. Extract & Format Job Postings for **Import JSON**

```text
Read profile.md and dashboard/config.js (or follow the allowed values I paste below).
Analyze the job postings I share and keep ONLY the ones that match my hard filtering rules.

For each matching job, output a single valid JSON array matching data/jobs.schema.json with:
- Exact "track" and "region" values from dashboard/config.js
- "companySector" (3-8 word summary of what the company does)
- "atsKeywords" (4-6 key technical/domain keywords from the posting)
- "priority" (1-5 based on fit with my profile)
- Direct posting URL only (never invent URLs)

Output ONLY the JSON array inside a fenced ```json block so I can paste it into the dashboard's Import JSON modal.

[PASTE JOB DESCRIPTIONS, URLS, OR SEARCH RESULTS HERE]
```

---

## 3. Tailor Your CV & Cover Note to One Listing

```text
Using my profile in profile.md and the following job listing (including its atsKeywords):

[PASTE THE JOB OBJECT FROM data/jobs.json OR THE FULL JOB DESCRIPTION]

Please give me:
1. The top 5 matches between my profile and the role.
2. Any gaps or missing keywords I should address honestly.
3. 3-5 tailored resume bullet point suggestions using the role's ATS keywords naturally.
4. A concise 4-sentence outreach / cover note tailored to this company and sector.
```

---

## 4. Weekly Watchlist Check

```text
Read AGENTS.md, profile.md, dashboard/config.js, and watchlist.md.
Check the portals in watchlist.md for newly opened roles that strictly match my profile.md rules.

Skip any roles that already appear in data/jobs.json (deduplicate by URL or company + role).
For any new matches:
1. Add them to data/jobs.json, data/jobs.js (keep window.JOBS_DATA in sync), and offers.md.
2. Do NOT overwrite status, dateApplied, nextStep, or notes on existing entries.
3. Update the "Last full review" date in watchlist.md.
4. Summarize what was added and why each role fits.
```

---

## 5. Clean & Sync Repository Files

```text
Read AGENTS.md and validate this workspace:
1. Check that data/jobs.json is valid JSON matching data/jobs.schema.json.
2. Confirm every job uses a valid track, region, and status from dashboard/config.js.
3. Sync data/jobs.js (window.JOBS_DATA = [...]) and offers.md so they match data/jobs.json exactly.
4. Report any duplicate entries (same id, URL, or company + role) without deleting anything until I confirm.
```
