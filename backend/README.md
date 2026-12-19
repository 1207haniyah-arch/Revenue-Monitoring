# Monitoring PKB backend: Google Apps Script (read-only)

Daily and monthly revenue data is kept by the team in Google Sheets (Drive). `apps-script/Code.gs` is deployed as a **web app** that:
- reads files from **one allowed folder** only (folder ID in Script Properties, not in code),
- checks an access **token** using a hash comparison,
- rate-limits requests and caches results for 5 minutes,
- has only `drive.readonly` and `spreadsheets.readonly` scopes, with **no write endpoint**.

The API contract is in the header comment of `Code.gs`. At deploy time the frontend reads `frontend/config.json` (see `config.example.json`); that file is not committed.
