import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { syncAllToSheets } from '@/lib/googleSheets';

// GET /api/transactions - ambil semua transaksi
export async function GET() {
  try {
    // Log env vars untuk debug (tanpa password)
    console.log('DB Config:', {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      database: process.env.DB_DATABASE,
      user: process.env.DB_USERNAME,
      hasDatabaseUrl: !!process.env.DATABASE_URL,
    });

    const result = await query(
      'SELECT * FROM transactions ORDER BY date DESC',
      []
    );
    return NextResponse.json(result.rows, { status: 200 });
  } catch (err) {
    console.error('GET /api/transactions error:', err.message, err.code);
    return NextResponse.json({ 
      message: 'Gagal mengambil transaksi', 
      error: err.message,
      code: err.code,
      detail: err.detail || null
    }, { status: 500 });
  }
}

// POST /api/transactions - buat transaksi baru
export async function POST(request) {
  try {
    const body = await request.json();

    // Validasi field wajib
    const errors = {};
    if (!body.type || !['income', 'expense'].includes(body.type)) {
      errors.type = ['Tipe harus income atau expense'];
    }
    if (!body.category || body.category.trim().length === 0) {
      errors.category = ['Kategori wajib diisi'];
    }
    if (!body.date) {
      errors.date = ['Tanggal wajib diisi'];
    }
    if (body.amount !== undefined && body.amount !== null) {
      if (isNaN(body.amount) || body.amount < 0 || body.amount > 999999999999) {
        errors.amount = ['Jumlah tidak valid'];
      }
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ message: 'Validation error', statusCode: 400, errors }, { status: 400 });
    }

    const result = await query(
      `INSERT INTO transactions 
        (type, amount, category, date, notes, "namaBarang", "namaSpesifik", kadar, 
         "beratAwal", "beratTerima", lantak, "jenisProses", "jenisTransaksi", 
         kadar_karat, berat, ongkos, harga_per_gram, kode_baki, baris_ke, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,NOW(),NOW())
       RETURNING *`,
      [
        body.type.toLowerCase(),
        body.amount ?? 0,
        body.category,
        new Date(body.date).toISOString(),
        body.notes ?? null,
        body.namaBarang ?? null,
        body.namaSpesifik ?? null,
        body.kadar ?? null,
        body.beratAwal ?? null,
        body.beratTerima ?? null,
        body.lantak ?? null,
        body.jenisProses ?? null,
        body.jenisTransaksi ?? null,
        body.kadar_karat ?? null,
        body.berat ?? null,
        body.ongkos ?? null,
        body.harga_per_gram ?? null,
        body.kode_baki ?? null,
        body.baris_ke ?? null,
      ]
    );

    const transaction = result.rows[0];

    // Sync ke Google Sheets (non-blocking)
    syncAllToSheets().catch((e) => console.error('Sheets sync error:', e));

    return NextResponse.json(transaction, { status: 201 });
  } catch (err) {
    console.error('POST /api/transactions error:', err);
    return NextResponse.json({ message: 'Gagal menyimpan transaksi: ' + err.message, statusCode: 500 }, { status: 500 });
  }
}
