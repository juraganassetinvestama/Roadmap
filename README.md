# BizPlanner — JURAGAN Group

Offline app (PWA) to plan every business in the JURAGAN Group: dated milestones, a capital & income plan that orders the businesses automatically, and one Business Model Canvas per business.

Starting data comes from the **Roadmap** sheet in `Roadmap.xlsx`: the businesses, each with milestones and a BMC. Action items that are not businesses of their own are milestones of the business they grow: JURAGAN content and the team's WMI/CFP/CFA certifications sit in the JURAGAN app, franchising sits in kopiBRU (FMCG), and selling our own funds in the app sits in the investment manager.

## Tabs
- **Business**: one card per business unit (kopiBRU, Bakery, myKASIR, ERP, …) in funding order, tagged with its growth path & stage. Capital, allocated, **net income** and status are edited right on the card and feed the plan and the flywheel's financial position (a business set to **Running** counts its full net income now). Capital can be 0 — such a business needs no cash and starts as soon as its previous stage allows. Each card shows the **5 nearest open targets** (ticked ones are hidden — “show all” brings them back); businesses outside the shortlist are folded under **Later**.
- **Roadmap**: flywheel (each business's profit funds the next), **growth paths** (stages toward each end goal), the **capital & income planner**, and a year-by-year timeline 2027 → 2050 with targets vs actuals.
- **BMC**: one business = one Business Model Canvas, as a table.

## Shortlist (top 20)
Every business has an **ecosystem fit** score (1–5): how much it reuses what the group already has (kopiBRU outlets, the JURAGAN app & audience, Kavling/property, myKASIR) **and Blora's local strengths**: teak, corn & farming, cattle, and the Cepu Block oil & gas field next door.

Milestone dates are set for a lean, AI-assisted team (e.g. 1,000 followers ~2 months after content starts). Planner defaults: full income after 9 months, 2 months between new businesses, 6 months after a prerequisite.
The shortlist = the full growth paths of the starter businesses (up to their end goal) + the best **ROI × fit** for the remaining slots (fit ≥ 3 first). Only the shortlist is planned in the flywheel and timeline; the rest is parked under **Later**.
Change the size in the planner (0 = plan everything), or force a business in/out from its details.

## Growth paths
Many businesses are stages of one business growing towards an end goal — e.g. JURAGAN starts as a finance tracker app and ends as a securities company.
Roadmap tab → **Growth paths** (below the flywheel) shows each path with its stages (unlocked ✓, next, locked 🔒). A stage starts after the previous stage has run for the set number of months.
Put a business in a path and pick its stage from its details; edit or add paths from that section.

## Flywheel
A time machine for the plan. **Play the years** (or drag the slider) to watch the wheel spin up month by month: businesses unlock 🔒→✓ as free cash covers their capital.
The **financial position** above the wheel shows, for the month shown (today by default): stages running, capital in & allocated, monthly income, free cash, and how far the cash is towards the next unlock (also drawn as a gold ring around the next node).
Each node's coloured ring = its growth path. **Tour** cycles the centre through the businesses; tap any node for its details. **Today** jumps back to now.

## Capital & income planner
Edit a business's capital, the amount **allocated now**, or monthly net income (in the planner table or in its details) and the order and dates update on their own.
Starter businesses (capital already allocated: kopiBRU, JURAGAN, Kavling) come first; the next businesses go strictly from the smallest capital up.
Each month, income from running businesses is added to cash; the next business in line starts when cash covers its share of the capital (the rest comes from loans/partners).
Settings: free (unallocated) cash, loan/partner share, months to full income, months between new businesses, months after a prerequisite, and whether to fund the smallest capital or the fastest payback first.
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
