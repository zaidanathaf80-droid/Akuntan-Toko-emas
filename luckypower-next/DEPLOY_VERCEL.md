# Panduan Deploy ke Vercel

## Langkah 1: Push ke GitHub

1. Buat repository baru di GitHub (misal: `luckypower-app`)
2. Di folder `luckypower-next`, jalankan:
```bash
git init
git add .
git commit -m "Initial Next.js migration"
git remote add origin https://github.com/USERNAME/luckypower-app.git
git push -u origin main
```

## Langkah 2: Deploy di Vercel

1. Buka https://vercel.com dan login
2. Klik "New Project"
3. Import repository GitHub yang baru dibuat
4. Vercel akan otomatis detect Next.js
5. Klik "Deploy" — JANGAN dulu, baca langkah 3 dulu!

## Langkah 3: Setup Environment Variables di Vercel

Sebelum deploy, tambahkan semua environment variables berikut di Vercel dashboard:
(Settings → Environment Variables)

| Key | Value |
|-----|-------|
| `DB_HOST` | `db.rgbkcjljxvfmaamqrqfq.supabase.co` |
| `DB_PORT` | `5432` |
| `DB_DATABASE` | `postgres` |
| `DB_USERNAME` | `postgres` |
| `DB_PASSWORD` | `[password database]` |
| `DB_SSLMODE` | `require` |
| `GOOGLE_SHEET_ID` | `1jPwEEX_biLikh1DegZzzMi_stfibkowJ` |
| `GOOGLE_SHEETS_CREDENTIALS` | `[isi file google-sheets.json dalam satu baris]` |

### Cara convert google-sheets.json ke satu baris:
Buka file `google-sheets.json`, lalu jalankan di terminal:
```bash
# Windows PowerShell:
(Get-Content google-sheets.json -Raw) -replace "`r`n", "" -replace "`n", ""
```
Copy hasilnya dan paste sebagai value `GOOGLE_SHEETS_CREDENTIALS`.

## Langkah 4: Deploy

Setelah environment variables diisi, klik Deploy.

## Catatan Penting

- Setelah deploy, URL aplikasi akan menjadi: `https://luckypower-app.vercel.app`
- Frontend dan Backend ada di URL yang sama — tidak perlu CORS config
- Database tetap di Supabase (tidak berubah)
- Google Sheets sync tetap berjalan via API routes
