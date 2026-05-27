import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/nota-laku
export async function GET() {
  try {
    const result = await query(
      `SELECT * FROM nota_lakus WHERE deleted_at IS NULL ORDER BY created_at DESC`,
      []
    );
    return NextResponse.json(result.rows, { status: 200 });
  } catch (err) {
    console.error('GET /api/nota-laku error:', err);
    return NextResponse.json({ message: 'Failed to fetch nota', error: err.message }, { status: 500 });
  }
}

// POST /api/nota-laku
export async function POST(request) {
  try {
    const body = await request.json();

    // Validasi field wajib
    if (!body.no_nota) {
      return NextResponse.json({ message: 'no_nota wajib diisi' }, { status: 400 });
    }
    if (!body.tanggal) {
      return NextResponse.json({ message: 'tanggal wajib diisi' }, { status: 400 });
    }

    const result = await query(
      `INSERT INTO nota_lakus 
        (no_nota, transaction_id, nama_pelanggan, nama_barang, nama_spesifik, kadar,
         kode_baki, baris_ke, berat, harga, harga_per_gram, panjang, ti, pt, selisih,
         foto_base64, is_kokot, tanggal, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,NOW(),NOW())
       RETURNING *`,
      [
        body.no_nota,
        body.transaction_id ?? null,
        body.nama_pelanggan ?? null,
        body.nama_barang ?? null,
        body.nama_spesifik ?? null,
        body.kadar ?? null,
        body.kode_baki ?? null,
        body.baris_ke ?? null,
        body.berat ?? null,
        body.harga ?? null,
        body.harga_per_gram ?? null,
        body.panjang ?? null,
        body.ti ?? null,
        body.pt ?? null,
        body.selisih ?? null,
        body.foto_base64 ?? null,
        body.is_kokot ?? false,
        new Date(body.tanggal).toISOString(),
      ]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (err) {
    console.error('POST /api/nota-laku error:', err);
    return NextResponse.json({ message: 'Failed to create nota', error: err.message }, { status: 500 });
  }
}
