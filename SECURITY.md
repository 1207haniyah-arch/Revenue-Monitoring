# Security Policy: Monitoring PKB

## Principles
1. **No secrets in the repository.** Server URLs, API keys, tokens and passwords are never committed. Configuration is set at deploy time (`frontend/js/00-config.js` or Script Properties), and `.env` files are ignored by git.
2. **The frontend is only a display layer.** The browser holds no special privileges; access rules are enforced on the server and in the database.
3. **Least privilege.** Visitors without login cannot read data; each role gets only the permissions it needs.
4. **Demo data only in public.** Real agency data is never uploaded to GitHub.

## How this app applies them
- Apps Script runs with **read-only** scopes; no function changes Drive.
- The readable folder and files are locked through Script Properties; files outside the folder are rejected.
- The token is stored in Script Properties and in `config.json` at deploy time (ignored by git), compared by hash, and rotated periodically.
- Per-minute rate limiting and caching reduce quota abuse.
- Public version: the real web app URL and token are removed and revenue figures are randomized.

## Other measures
- Every text value from data is HTML-escaped before rendering (XSS protection); no `eval` on user input.
- Excel imports are validated column by column before being sent to the server; anomalous rows are set aside, not saved.
- Logout clears the local session.

## Reporting a vulnerability
Please do not open a public issue. Contact the repository owner through GitHub or LinkedIn.
