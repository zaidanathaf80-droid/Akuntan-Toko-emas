import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { syncAllToSheets } from '@/lib/googleSheets';

// GET /api/transactions/:id
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const result = await query('SELECT * FROM transactions WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return NextResponse.json({ message: 'Transaction not found', statusCode: 404 }, { status: 404 });
    }

    return NextResponse.json(result.rows[0], { status: 200 });
  } catch (err) {
    console.error('GET /api/transactions/[id] error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

// PUT /api/transactions/:id
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Cek apakah transaksi ada
    const existing = await query('SELECT * FROM transactions WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return NextResponse.json({ message: 'Transaction not found', statusCode: 404 }, { status: 404 });
    }

    const t = existing.rows[0];

    // Merge dengan data baru
    const updated = {
      type: body.type !== undefined ? body.type.toLowerCase() : t.type,
      amount: body.amount !== undefined ? (body.amount ?? 0) : t.amount,
      category: body.category !== undefined ? body.category : t.category,
      date: body.date !== undefined ? new Date(body.date).toISOString() : t.date,
      notes: 'notes' in body ? body.notes : t.notes,
      namaBarang: 'namaBarang' in body ? body.namaBarang : t.namaBarang,
      namaSpesifik: 'namaSpesifik' in body ? body.namaSpesifik : t.namaSpesifik,
      kadar: 'kadar' in body ? body.kadar : t.kadar,
      beratAwal: 'beratAwal' in body ? body.beratAwal : t.beratAwal,
      beratTerima: 'beratTerima' in body ? body.beratTerima : t.beratTerima,
      lantak: 'lantak' in body ? body.lantak : t.lantak,
      jenisProses: 'jenisProses' in body ? body.jenisProses : t.jenisProses,
      jenisTransaksi: 'jenisTransaksi' in body ? body.jenisTransaksi : t.jenisTransaksi,
      kadar_karat: 'kadar_karat' in body ? body.kadar_karat : t.kadar_karat,
      berat: 'berat' in body ? body.berat : t.berat,
      ongkos: 'ongkos' in body ? body.ongkos : t.ongkos,
      harga_per_gram: 'harga_per_gram' in body ? body.harga_per_gram : t.harga_per_gram,
      kode_baki: 'kode_baki' in body ? body.kode_baki : t.kode_baki,
      baris_ke: 'baris_ke' in body ? body.baris_ke : t.baris_ke,
    };

    const result = await query(
      `UPDATE transactions SET
        type=$1, amount=$2, category=$3, date=$4, notes=$5,
        "namaBarang"=$6, "namaSpesifik"=$7, kadar=$8, "beratAwal"=$9, "beratTerima"=$10,
        lantak=$11, "jenisProses"=$12, "jenisTransaksi"=$13, kadar_karat=$14,
        berat=$15, ongkos=$16, harga_per_gram=$17, kode_baki=$18, baris_ke=$19,
        updated_at=NOW()
       WHERE id=$20
       RETURNING *`,
      [
        updated.type, updated.amount, updated.category, updated.date, updated.notes,
        updated.namaBarang, updated.namaSpesifik, updated.kadar, updated.beratAwal, updated.beratTerima,
        updated.lantak, updated.jenisProses, updated.jenisTransaksi, updated.kadar_karat,
        updated.berat, updated.ongkos, updated.harga_per_gram, updated.kode_baki, updated.baris_ke,
        id,
      ]
    );

    syncAllToSheets().catch((e) => console.error('Sheets sync error:', e));

    return NextResponse.json(result.rows[0], { status: 200 });
  } catch (err) {
    console.error('PUT /api/transactions/[id] error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

// DELETE /api/transactions/:id
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const existing = await query('SELECT id FROM transactions WHERE id = $1', [id]);

    if (existing.rows.length === 0) {
      return NextResponse.json({ message: 'Transaction not found', statusCode: 404 }, { status: 404 });
    }

    await query('DELETE FROM transactions WHERE id = $1', [id]);

    syncAllToSheets().catch((e) => console.error('Sheets sync error:', e));

    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error('DELETE /api/transactions/[id] error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
