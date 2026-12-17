# Smagtronics SmagRack — GitHub Pages + Google Sheets Lead Capture Bundle

## Files Included
- `index.html` & `smagrack.html` — Full SmagRack, Smag_Aggregator, AI/H200/B200/MI300X/OCP Smart Rack & Benchmark website.
- `download.html` — Standalone Document Download & Lead Capture page.
- `google_apps_script_leads.gs` — Paste into Google Sheets (`Extensions → Apps Script`) to log all leads and email periodic digests to `sales@smagtronics.com`.
- `assets/` (19 images) & `assets/docs/` (11 PDFs).

## Setup Google Sheets Lead Logging (5 Minutes)
1. Create a Google Sheet on your `@smagtronics.com` account and name the tab `Leads`.
2. Add Row 1 headers: `Timestamp | Lead Type | Name | Email | Company | Item / Document | Message | Email Sent`.
3. Open **Extensions → Apps Script**, paste `google_apps_script_leads.gs`, and click **Deploy → New deployment → Web app** (*Execute as: Me*, *Who has access: Anyone*).
4. Copy the Web App URL and paste it into `GOOGLE_SHEET_WEBHOOK_URL = '...'` inside `index.html`, `smagrack.html`, and `download.html`.
5. In Apps Script → **Triggers**, add a **Time-driven** trigger for `sendPeriodicLeadDigest` (hourly or daily) to email new leads to `sales@smagtronics.com`.
