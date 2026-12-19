# Architecture: Monitoring PKB

```mermaid
flowchart LR
  K[Cashiers & admin] -->|enter revenue| GS[(Google Sheets<br/>Drive folder)]
  GS --> AS[Apps Script web app<br/>read-only · token · cache]
  AS -->|JSON| FE[Static frontend<br/>Chart.js · jsPDF · SheetJS]
  FE --> PIM[Management / TV dashboard]
  FE -->|local cache| LS[(localStorage<br/>instant display)]
  FE -. demo mode .-> D[data/seed.js synthetic]
```

- **Data source**: the Google Sheets the team already uses, so no new input app was needed.
- **Apps Script backend** is the only gateway to Drive and sends only what the dashboard needs.
- **Frontend** calculates derived KPIs (target achievement, year to date, early warning) and caches data so the dashboard opens instantly.

## Folder structure
```
frontend/          # display layer (HTML + CSS + JavaScript modules), static hosting
  index.html
  css/             # styles and themes
  js/              # app modules, loaded in numbered order (00-config first)
  vendor/          # bundled third-party libraries (if any)
  data/            # SYNTHETIC demo data for serverless mode
backend/           # database schema / server-side service
docs/              # documentation and screenshots
```
