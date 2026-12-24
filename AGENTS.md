# AGENTS.md — Instructions for AI Agents

This repository is a local, zero-dependency job search tracker. Follow these rules whenever you read, update, or generate data for this project.

## Source-of-Truth Files

| File | Purpose |
|---|---|
| `profile.md` | Candidate background, hard filtering rules, target roles, locations, skills, and ATS context. **Always read this first.** |
| `dashboard/config.js` | Valid `tracks`, `regions`, `statuses`, `mapHubs`, `defaultStartWindow`, and app title. **Always match these exact values.** |
| `data/jobs.json` | Canonical structured array of job listings (validated by `data/jobs.schema.json`). |
| `data/jobs.js` | Browser-safe copy of `data/jobs.json` wrapped as `window.JOBS_DATA = [...]` (needed for `file://` access). |
| `offers.md` | Human-readable Markdown summary table mirroring `data/jobs.json`. |
| `companies.md` | Curated target company directory. |
| `watchlist.md` | Weekly checklist of career portals to monitor. |
| `tracker.md` / `tracker.csv` | Application log exported from the dashboard or maintained directly. |

## Core Rules When Adding or Updating Jobs

1. **Read `profile.md` and `dashboard/config.js` first.** Only include roles that obey the candidate's filtering rules (experience level, contract type, locations, start window, direct link requirement, etc.).
2. **Use exact enum values** for:
   - `track`: must match a `name` inside `window.APP_CONFIG.tracks` in `dashboard/config.js`.
   - `region`: must match a `name` inside `window.APP_CONFIG.regions` in `dashboard/config.js`.
   - `status`: must match a `value` inside `window.APP_CONFIG.statuses` in `dashboard/config.js` (default `"New"`).
3. **Never fabricate URLs, salaries, or requirements.** If a field is unknown, leave it as `""` (or `"Rolling"` for `deadline` when no closing date is listed).
4. **Always include**:
   - `companySector`: a concise 3–8 word description of what the company does.
   - `atsKeywords`: 4–6 core technical or domain keywords extracted from the posting.
5. **Deduplicate before inserting.** Treat two listings as duplicates if they share the same `id`, normalized `url` (lowercased, trailing slash removed), or normalized `company + role`.
6. **Preserve user progress.** Never overwrite an existing entry's `status`, `dateApplied`, `nextStep`, or `notes` unless explicitly asked.
7. **Keep the three job files in sync** whenever you edit the workspace:
   - `data/jobs.json` (valid JSON array matching `data/jobs.schema.json`)
   - `data/jobs.js` (exact same array assigned to `window.JOBS_DATA = ...;`)
   - `offers.md` (updated summary table and total count/date)

## JSON Output Format (for Chat-Only Agents)

When you do **not** have filesystem access, return a single fenced JSON code block containing an array of objects conforming to `data/jobs.schema.json` so the user can paste it straight into the dashboard's **Import JSON** modal.

Minimal valid example:

```json
[
  {
    "company": "Example Corp",
    "companySector": "Cloud infrastructure & developer tools",
    "role": "Software Engineer — New Grad",
    "track": "Software / Eng",
    "location": "London (UK)",
    "region": "International",
    "startWindow": "Q3 2027",
    "status": "New",
    "priority": 5,
    "dateAdded": "2026-01-15",
    "deadline": "Rolling",
    "nextStep": "Review requirements and apply",
    "url": "https://example.com/jobs/12345",
    "atsKeywords": ["Python", "Distributed Systems", "SQL", "Docker", "Git"],
    "tags": ["Full-time", "New Grad", "0 YoE"],
    "notes": "Direct link verified. Matches candidate profile."
  }
]
```

## Personalizing the Template

When a user provides their resume/CV or career preferences:
1. Fill in `profile.md` cleanly, removing placeholder brackets `[...]`.
2. Update `dashboard/config.js` (`title`, `subtitle`, `defaultStartWindow`, `tracks`, `regions`, and `showMap`/`mapHubs`).
3. Populate `companies.md` and `watchlist.md` with relevant employers and official career portals.
4. Remove or replace the 3 fictional sample listings (`example-*`) in `data/jobs.json`, `data/jobs.js`, and `offers.md` only when requested or when adding real listings.
