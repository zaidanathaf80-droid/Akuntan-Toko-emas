import { google } from 'googleapis';
import { query } from './db';

function getGoogleAuth() {
  const credentialsJson = process.env.GOOGLE_SHEETS_CREDENTIALS;
  if (!credentialsJson) {
    throw new Error('GOOGLE_SHEETS_CREDENTIALS environment variable tidak ditemukan');
  }

  let credentials;
  try {
    credentials = JSON.parse(credentialsJson);
  } catch {
    throw new Error('GOOGLE_SHEETS_CREDENTIALS bukan JSON yang valid');
  }

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  return auth;
}

/**
 * Sinkronisasi seluruh data transaksi ke Google Sheets
 */
export async function syncAllToSheets() {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  if (!spreadsheetId) {
    console.warn('GOOGLE_SHEET_ID belum dikonfigurasi');
    return false;
  }

  try {
    const auth = getGoogleAuth();
    const sheets = google.sheets({ version: 'v4', auth });

    // Ambil semua transaksi dari DB
    const result = await query(
      'SELECT * FROM transactions ORDER BY date DESC',
      []
    );
    const transactions = result.rows;

    const range = 'Sheet1!A2:K';

    // Kosongkan data lama
    await sheets.spreadsheets.values.clear({
      spreadsheetId,
      range,
    });

    if (transactions.length === 0) return true;

    // Susun data baru
    const rows = transactions.map((t) => [
      t.date,
      t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      t.category,
      t.amount,
      t.namaBarang || '-',
      t.berat || '-',
      t.kadar_karat || '-',
      t.harga_per_gram || '-',
      t.ongkos || '-',
      t.kode_baki || '-',
      t.notes || '-',
    ]);

    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range,
      valueInputOption: 'USER_ENTERED',
      requestBody: { values: rows },
    });

    return true;
  } catch (err) {
    console.error('Google Sheets sync gagal:', err.message);
    return false;
  }
}
