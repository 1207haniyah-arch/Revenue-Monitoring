# Backend Monitoring PKB — Google Apps Script (baca-saja)

Data realisasi harian/bulanan dikelola tim di Google Sheets (Drive). `apps-script/Code.gs` di-deploy sebagai **Web App** yang:
- membaca file di **satu folder yang diizinkan** saja (ID folder di Script Properties, bukan di kode),
- memeriksa **token** dengan perbandingan hash,
- membatasi laju permintaan dan meng-cache hasil 5 menit,
- hanya punya izin `drive.readonly` & `spreadsheets.readonly`, **tidak ada endpoint tulis**.

Kontrak API ada di komentar kepala `Code.gs`. Frontend membaca `frontend/config.json` (lihat `config.example.json`) saat deploy; berkas ini tidak di-commit.
