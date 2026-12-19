# Arsitektur — Monitoring PKB

```mermaid
flowchart LR
  K[Kasir & admin] -->|isi realisasi| GS[(Google Sheets<br/>folder Drive)]
  GS --> AS[Apps Script Web App<br/>baca-saja · token · cache]
  AS -->|JSON| FE[Frontend statis<br/>Chart.js · jsPDF · SheetJS]
  FE --> PIM[Pimpinan / dashboard TV]
  FE -->|cache lokal| LS[(localStorage<br/>tampil instan)]
  FE -. mode demo .-> D[data/seed.js sintetis]
```

- **Sumber data**: Google Sheets yang sudah biasa dipakai tim, tidak perlu aplikasi input baru.
- **Backend Apps Script** menjadi satu-satunya pintu ke Drive dan hanya mengirim data yang dibutuhkan dashboard.
- **Frontend** menghitung KPI turunan (capaian target, YTD, early warning) dan menyimpan cache agar dashboard langsung tampil.

## Struktur folder
```
frontend/          # tampilan (HTML + CSS + modul JavaScript), bisa di-host statis
  index.html
  css/             # gaya & tema
  js/              # modul aplikasi, urut sesuai nomor (00-config dimuat pertama)
  vendor/          # pustaka pihak ketiga yang di-bundle (bila ada)
  data/            # DATA DEMO sintetis untuk mode tanpa server
backend/           # skema database / layanan server
docs/              # dokumentasi & tangkapan layar
```
