# Kebijakan Keamanan — Monitoring PKB

## Prinsip
1. **Tidak ada rahasia di repositori.** URL server, API key, token, dan password tidak pernah di-commit. Konfigurasi diisi saat deploy (`frontend/js/00-config.js` atau Script Properties), dan berkas `.env` diabaikan oleh `.gitignore`.
2. **Frontend hanya wadah tampilan.** Browser tidak memegang hak istimewa apa pun; semua aturan akses ditegakkan di sisi server/database.
3. **Hak akses minimum.** Pengunjung tanpa login tidak bisa membaca data; setiap peran hanya mendapat izin yang dibutuhkan.
4. **Data demo saja di repo publik.** Data asli instansi tidak pernah diunggah ke GitHub.

## Penerapan di aplikasi ini
- Apps Script berjalan dengan cakupan **read-only**; tidak ada fungsi yang mengubah Drive.
- Folder & file yang boleh dibaca dikunci lewat Script Properties; file di luar folder ditolak.
- Token disimpan di Script Properties dan di `config.json` saat deploy (di-ignore git), dibandingkan lewat hash; ganti berkala.
- Pembatas laju per menit dan cache mengurangi risiko penyalahgunaan kuota.
- Versi publik: URL Web App dan token asli dihapus, angka realisasi diacak.

## Kunci Supabase: anon vs service_role
| Kunci | Boleh di browser? | Keterangan |
|---|---|---|
| `anon` / publishable | Ya | Kunci publik; tanpa login hanya mendapat apa yang diizinkan policy RLS (di sini: tidak ada). |
| `service_role` / secret | **Tidak pernah** | Melewati RLS. Hanya untuk skrip server/admin, disimpan sebagai secret. |

## Lapisan lain
- Escape HTML untuk setiap teks dari data (mencegah XSS); tidak ada `eval` atas input pengguna.
- Impor Excel divalidasi per kolom sebelum dikirim ke server; baris anomali dipisahkan, bukan disimpan.
- Sesi login memakai JWT Supabase dengan masa berlaku terbatas; tombol *Keluar* menghapus sesi lokal.
- Audit trail untuk perubahan data penting.

## Melaporkan celah keamanan
Mohon jangan membuka *issue* publik. Hubungi pemilik repositori melalui pesan GitHub/LinkedIn.
