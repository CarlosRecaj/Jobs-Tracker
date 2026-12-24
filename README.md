# Jobs Tracker — Job Search & Application Tracker Template

A lightweight, 100% local, zero-dependency template to organize your job search with an **interactive dashboard** (Table + Kanban) and easy-to-customize Markdown files.

No server, database, or installation required: just open `dashboard/index.html` in your browser.

## Preview

> *Note: Screenshots use fictional demo listings for illustration purposes.*

| Kanban View (Dark) | Detail &amp; Edit Modal |
|---|---|
| ![Kanban view screenshot](docs/screenshots/kanban-dark.png) | ![Job detail modal screenshot](docs/screenshots/detail-modal.png) |

| Light Theme | Interactive 3D Map &amp; Analytics |
|---|---|
| ![Light theme screenshot](docs/screenshots/kanban-light.png) | ![Analytics and map screenshot](docs/screenshots/analytics-map.png) |

## What's Included

- **Interactive Dashboard** ([`dashboard/index.html`](dashboard/index.html)):
  - **Clickable KPIs** (Total, To review, Saved, Applied, OA & interviews, Offers).
  - **Distribution charts** by track and location, plus an optional **interactive 3D hub map**.
  - **Kanban View** with drag-and-drop between columns, a delete drop zone, and an **Undo** button.
  - **Table View** with instant filtering and quick inline status updates.
  - **Batch JSON Import** with automatic duplicate detection.
  - **Export** to `tracker.csv` and `jobs.json`.
  - **Backup / Restore** for full local browser state (`localStorage`).
  - **Light and dark theme**.
- **Centralized Configuration** ([`dashboard/config.js`](dashboard/config.js)): customize title, subtitle, default start window, tracks, regions, map pins, statuses, and Kanban columns from a single file.
- **Fillable Markdown Templates**:
  - [`profile.md`](profile.md) — Your background, target roles, locations, and skills.
  - [`companies.md`](companies.md) — Curated list of target companies.
  - [`watchlist.md`](watchlist.md) — Weekly career-portal checklist.
  - [`offers.md`](offers.md) — Markdown summary of active listings.
  - [`tracker.md`](tracker.md) & [`tracker.csv`](tracker.csv) — Markdown and CSV application trackers.
- **AI-Agent Friendly**:
  - [`AGENTS.md`](AGENTS.md) — Universal instructions read by coding agents (source-of-truth files, enum rules, deduplication, and sync rules).
  - [`PROMPTS.md`](PROMPTS.md) — Copy-paste prompts for **any** AI assistant (onboarding from your CV, extracting jobs as JSON, tailoring your resume, weekly watchlist checks, and file validation).
  - [`data/jobs.schema.json`](data/jobs.schema.json) — Formal JSON Schema so agents and editors generate valid job entries on the first try.
- **Sample Data**: [`data/jobs.json`](data/jobs.json) and [`data/jobs.js`](data/jobs.js) include 3 fictional listings so you can test the dashboard right away.

## Quick Start (3 minutes)

> No installation, server, or build step required — everything runs locally in your browser.

1. **Get your own copy**: clone this repository (or click **Use this template** / **Code → Download ZIP** on GitHub and unzip it):
   ```bash
   git clone <your-repo-url>
   cd <repo-folder>
   ```
2. **Initialize & open the dashboard**: double-click [`dashboard/index.html`](dashboard/index.html) to open it in your browser. You will see 3 fictional sample listings so you can explore right away.
3. **Customize it**: edit [`dashboard/config.js`](dashboard/config.js) (or let an AI agent do it using Prompt #1 in [`PROMPTS.md`](PROMPTS.md)) to configure:
   - `title`, `subtitle`, and `defaultStartWindow`.
   - `tracks` (your career tracks or role categories).
   - `regions` (e.g. `Local` vs `International`, or `On-site` vs `Remote`).
   - `showMap` (`true` or `false`) and `mapHubs` to adjust the map pins. *(Note: the bundled `region-relief.jpg` asset shows Europe; users outside Europe can set `showMap: false` or replace that image.)*
   - `storagePrefix` (unique per copy of the project).
4. **Fill in the Markdown files**: complete [`profile.md`](profile.md), [`companies.md`](companies.md), and [`watchlist.md`](watchlist.md) with your own details.
5. **Replace the sample data with your job listings**:
   - Delete the 3 sample cards directly from the dashboard (or drag them to the delete drop zone).
   - Add your own manually via **+ Add Job**, in bulk via **Import JSON** (copy the template right inside the modal), or by editing [`data/jobs.json`](data/jobs.json) and [`data/jobs.js`](data/jobs.js).
   - *(Tip)* Use **Save backup** occasionally to back up your local browser state (`localStorage`).

## Working With Any AI Agent

This template intentionally excludes scraping scripts, local credentials, and vendor-specific agent configs so it works cleanly with **any** assistant you prefer:

- **Coding agents / Agentic IDEs** (Cursor, Claude Code, Codex, Antigravity, etc.): open this folder and point the agent to [`AGENTS.md`](AGENTS.md). It will automatically know how to read `profile.md`, respect `dashboard/config.js`, validate against [`data/jobs.schema.json`](data/jobs.schema.json), and keep `data/jobs.json`, `data/jobs.js`, and `offers.md` in sync.
- **Web chat assistants** (ChatGPT, Claude, Gemini, etc.): copy a prompt from [`PROMPTS.md`](PROMPTS.md), paste your `profile.md` + job descriptions, and paste the returned JSON block directly into the dashboard's **Import JSON** modal.

### Optional External Tools & Credits

For automated multi-board job discovery, this workflow pairs well with:

- **[JobSpy](https://github.com/speedyapply/JobSpy)** *(MIT License)* — open-source library for searching job postings across multiple job boards, including its official built-in **[JobSpy MCP server (`mcp-jobspy`)](https://github.com/speedyapply/JobSpy/blob/main/mcp/README.md)** to connect directly to AI assistants (`uvx mcp-jobspy@latest` or `pip install "python-jobspy[mcp]"`).

This tool is an external project and is **not** bundled in this repository.

## Project Structure

```text
.
├── dashboard/
│   ├── assets/3d/      # 3D visual assets
│   ├── lib/tilt3d.js   # Lightweight 3D tilt effect
│   ├── app.js          # Dashboard logic
│   ├── base.css        # Base styles
│   ├── config.js       # Customizable configuration (edit this file)
│   ├── index.html      # Main dashboard entry point
│   ├── styles.css      # Dashboard styles
│   └── tokens.css      # Color and typography tokens
├── data/
│   ├── jobs.js         # Base data for file:// browser access
│   ├── jobs.json       # Base data in JSON format
│   └── jobs.schema.json # JSON Schema for validation & AI outputs
├── AGENTS.md           # Universal rules for AI coding agents
├── PROMPTS.md          # Copy-paste prompts for any AI assistant
├── companies.md        # Target companies template
├── offers.md           # Active listings template
├── profile.md          # Candidate profile template
├── tracker.csv         # Empty CSV tracker template
├── tracker.md          # Markdown tracker template
├── watchlist.md        # Weekly review checklist template
├── .gitignore
├── LICENSE
└── README.md
```

## License

Released under the [MIT License](LICENSE).
