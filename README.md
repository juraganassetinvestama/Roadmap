# BizPlanner — JURAGAN Group

Offline app (PWA, interface in English; business content — names, milestones, BMC — in Indonesian) to plan every business in the JURAGAN Group: dated milestones, a capital & income plan that orders the businesses automatically, and one Business Model Canvas per business.

Starting data comes from the **Roadmap** sheet in `Roadmap.xlsx`: the businesses, each with milestones and a BMC. Action items that are not businesses of their own are milestones of the business they grow: JURAGAN content and the team's WMI/CFP/CFA certifications sit in the JURAGAN app, franchising sits in kopiBRU (FMCG), and selling our own funds in the app sits in the investment manager.

## Tabs
- **Business**: focused on ticking targets. One card per business unit (kopiBRU, Bakery, myKASIR, ERP, …), sorted by status (**Running** first, then Planned, On hold, Done) then **who starts first** (smallest capital first on the same month) — the same # is used in the flywheel and the planner, with its growth path & stage and a one-line summary (capital **needed** — the ideal — and capital **allocated** — what is already set aside · net income · **ROI** per year · **rating** ★ = ecosystem fit 1–5 · status — edit them in **Detail**). Each card shows the **5 nearest open targets** (ticked ones are hidden — “show all” brings them back); businesses outside the shortlist are folded under **Later**.
- **Roadmap**: flywheel (each business's profit funds the next), **growth paths** (stages toward each end goal), the **capital & income planner**, and a year-by-year timeline 2027 → 2050 with targets vs actuals.
- **BMC**: one business = one Business Model Canvas, as a table.

## Shortlist (top 25)
Every business has an **ecosystem fit** score (1–5): how much it reuses what the group already has (kopiBRU outlets, the JURAGAN app & audience, Kavling/property, myKASIR) **and Blora's local strengths**: teak, corn & farming, cattle, and the Cepu Block oil & gas field next door.

Milestone dates are set for a lean, AI-assisted team (e.g. 1,000 followers ~2 months after content starts). Planner defaults: full income after 9 months, 2 months between new businesses, 6 months after a prerequisite.
The shortlist = the full growth paths of the starter businesses (up to their end goal) + the best **ROI × fit** for the remaining slots (fit ≥ 3 first). Only the shortlist is planned in the flywheel and timeline; the rest is parked under **Later**.
Change the size in the planner (0 = plan everything), or force a business in/out from its details.

## Growth paths
Many businesses are stages of one business growing towards an end goal — e.g. JURAGAN starts as a finance tracker app and ends as a securities company.
Roadmap tab → **Growth paths** (below the flywheel) shows each path with its stages (unlocked ✓, next, locked 🔒). A stage starts after the previous stage has run for the set number of months.
Put a business in a path and pick its stage from its details; edit or add paths from that section. A path can be marked **parallel** (Edit → “start in parallel?”): its stages don't wait for each other — Teknolog.ai is parallel, so the apps (myKASIR, BLAJARSkill, agendas) start as soon as income allows; ERP still waits for myKASIR.

## Flywheel
Each business's profit builds the cash that unlocks the next: unlocked stages are green, the next one has a gold ring, the rest are locked 🔒.
**Financial position now** above the wheel is calculated from every business's capital, allocation, net income and status (a business set to **Running** counts its full net income now): stages running, capital allocated vs needed (and how much is short), **cash flow** per month, **Free cash** (an input: type the cash you have now) and how far it is towards the next unlock.
Each node's coloured ring = its growth path. **Tour** cycles the centre through the businesses; tap any node for its details.

## Capital & income planner
Edit a business's capital **needed** (the ideal amount), the amount **allocated now** (already set aside — may be less than needed; the gap shows as “short”), or monthly net income (in the planner table or in its details) and the order and dates update on their own.
Starter businesses (capital already allocated: kopiBRU, JURAGAN, Kavling) come first and start on what is allocated; the next businesses go strictly from the smallest capital up.
Cash starts with your **Free cash** (entered in the flywheel: the cash you have now), then each month the cash flow (net income) of running businesses is added; the next business in line **unlocks when that cash covers its capital** (minus what is already allocated). Changing Free cash re-plans the dates. A business with 0 capital unlocks right away.
Settings: shortlist size (default 25), months to full income, months between new businesses, months after a prerequisite, and whether to fund the smallest capital or the fastest payback first.
**Running** or **Done** businesses keep their dates; **On hold** ones are skipped.

## Back up to Google Sheets
Menu ⋯ → **Back up to Google Sheets**. One-time setup: paste the code the app gives you into Extensions → Apps Script of your own sheet, deploy it as a web app (Execute as: Me, Access: Anyone) and paste the URL into the app.
The sheet gets tabs for Businesses, Milestones, BMC and Yearly targets, plus `_backup` for restoring. Backups run automatically after changes when online.

Data lives in the browser on each device (localStorage) and in your Google Sheet, not in this repo.

## Files
- `index.html`, `app.js`, `seed.js`, `sw.js`, `manifest.webmanifest`: the PWA (installable, works offline).
- `BizPlanner-satu-file.html`: everything in one file, to open directly or embed in Google Sites (Insert → Embed → Embed code).

## Install on Android
Open the site in Chrome on Android → menu ⋯ → **Install app** (or ⋯ in the app → Install app).
