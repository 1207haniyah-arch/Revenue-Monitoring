# Monitoring PKB — Dashboard Realisasi Pajak Kendaraan UPTD

> **Versi demo portofolio.** Semua data di repositori ini fiktif. Lihat [Kenapa memakai data demo?](#kenapa-memakai-data-demo) · [Arsitektur](docs/ARCHITECTURE.md) · [Keamanan](SECURITY.md)

Dashboard eksekutif realisasi PKB harian/bulanan, kinerja kasir, capaian e-Samsat, dan peringatan dini target.

**English summary:** A live executive dashboard for motor-vehicle tax revenue at a regional tax office: daily and monthly realization, cashier performance, e-Samsat share, year-over-year comparison, and early-warning alerts against targets. Data stays in the team's existing Google Sheets and is served by a read-only, token-protected Google Apps Script API. This public version uses scaled, randomized numbers.

## Masalah yang diselesaikan
Pimpinan perlu memantau capaian target penerimaan setiap hari, tetapi data tersebar di banyak file Excel per kasir dan per bulan. Dashboard ini menarik data langsung dari Google Drive tim dan menampilkannya dalam satu layar yang siap dipresentasikan.

## Fitur utama
- **Executive Dashboard**: realisasi vs target, YTD, tren bulanan.
- **Kinerja Kasir** & **Analisis Kasir**, **Monitoring Harian**, **Capaian e-Samsat**.
- **Perbandingan UPTD** & **Perbandingan Tahun**.
- **Early Warning**: indikator yang berisiko tidak mencapai target.
- **Impor/Ekspor & Cetak** (Excel, PDF), backup & restore.

## Arsitektur singkat
| Lapisan | Isi | Folder |
|---|---|---|
| Frontend | JavaScript modular, Chart.js, jsPDF, SheetJS, html2canvas | `frontend/` |
| Backend | Google Apps Script Web App (read-only API) di atas Google Sheets | `backend/apps-script/` |
| Data demo | Angka realisasi yang diskalakan & diacak | `frontend/data/` |

Detail alur data ada di [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Kenapa memakai data demo?
Aplikasi ini dipakai untuk pekerjaan nyata di instansi pemerintah dan mengolah data wajib pajak yang **bersifat rahasia** (UU Perpajakan & UU Pelindungan Data Pribadi). Karena itu repositori publik ini adalah **versi demo**:
- Seluruh nama, alamat, nomor telepon, nomor polisi, NIP, dan nominal adalah **data sintetis** yang dibangkitkan program, bukan data asli yang disamarkan.
- Angka agregat diacak/diskalakan sehingga tidak mencerminkan penerimaan pajak sebenarnya.
- URL server, API key, token, kop surat resmi, logo instansi, dan kontak petugas **dihapus**.
- Kode program, logika bisnis, struktur basis data, dan alur kerja **sama dengan versi produksi**.

## Cara mencoba
- **Online:** buka halaman GitHub Pages repositori ini (Settings → Pages → branch `main`, folder `/`).
- **Lokal:** buka `frontend/index.html` di browser. Tidak perlu instalasi; data demo langsung termuat.

## Tangkapan layar
| Executive Dashboard | Kinerja Kasir |
|---|---|
| ![](docs/screenshots/01-executive-dashboard.png) | ![](docs/screenshots/02-kinerja-kasir.png) |
| **Early Warning** | **Perbandingan Tahun** |
| ![](docs/screenshots/03-early-warning.png) | ![](docs/screenshots/04-perbandingan-tahun.png) |

---
Dibuat oleh **Hani** · UPTD PPRD Wilayah Samarinda, Bapenda Provinsi Kalimantan Timur.
