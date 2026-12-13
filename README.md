# BizPlanner — JURAGAN Group

Offline app (PWA) to plan every business in the JURAGAN Group: dated milestones, a capital & income plan that orders the businesses automatically, and one Business Model Canvas per business.

Starting data comes from the **Roadmap** sheet in `Roadmap.xlsx`: 39 businesses (action items), each with milestones and a BMC.

## Tabs
- **Business**: the 39 businesses in funding order (#1, #2, …), with status, capital, monthly income, start date and a milestone checklist.
- **Roadmap**: flywheel (each business's profit funds the next), the **capital & income planner**, and a year-by-year timeline 2027 → 2050 with targets vs actuals.
- **BMC**: one business = one Business Model Canvas, as a table.

## Shortlist (top 20)
Every business has an **ecosystem fit** score (1–5): how much it reuses what the group already has (kopiBRU outlets, the JURAGAN app & audience, Kavling/property, myKASIR).
The shortlist = starter businesses + the best **ROI × fit** (fit ≥ 3 first). Only the shortlist is planned in the flywheel and timeline; the rest is parked under **Later**.
Change the size in the planner (0 = plan everything), or force a business in/out from its details.

## Flywheel
Unlocked businesses (starters, running, or past their start date) are green and pass coins to the next one; the next business to unlock pulses amber; the rest are locked 🔒 until free cash covers their capital.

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
