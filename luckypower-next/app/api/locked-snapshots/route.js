import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/locked-snapshots?category=xxx
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    let sql = `SELECT * FROM locked_snapshots WHERE deleted_at IS NULL`;
    const values = [];

    if (category) {
      sql += ` AND category = $1`;
      values.push(category);
    }

    sql += ` ORDER BY created_at ASC`;

    const result = await query(sql, values);
    return NextResponse.json(result.rows, { status: 200 });
  } catch (err) {
    console.error('GET /api/locked-snapshots error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

// POST /api/locked-snapshots
export async function POST(request) {
  try {
    const body = await request.json();

    // Validasi
    const errors = {};
    if (!body.category) errors.category = ['Kategori wajib diisi'];
    if (!body.date) errors.date = ['Tanggal wajib diisi'];
    if (!body.period) errors.period = ['Period wajib diisi'];
    if (body.totalModal === undefined) errors.totalModal = ['totalModal wajib diisi'];
    if (body.totalBeratTambahan === undefined) errors.totalBeratTambahan = ['totalBeratTambahan wajib diisi'];
    if (body.nilaiKemurnianEmas === undefined) errors.nilaiKemurnianEmas = ['nilaiKemurnianEmas wajib diisi'];
    if (!body.hargaEmasStatus) errors.hargaEmasStatus = ['hargaEmasStatus wajib diisi'];

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ message: 'Validation error', statusCode: 400, errors }, { status: 400 });
    }

    const result = await query(
      `INSERT INTO locked_snapshots
        (category, date, period, "totalModal", "totalBeratTambahan", "nilaiKemurnianEmas",
         "hargaEmasPerGram", "hargaEmasStatus", transaction_ids, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW(),NOW())
       RETURNING *`,
      [
        body.category,
        new Date(body.date).toISOString(),
        body.period,
        body.totalModal,
        body.totalBeratTambahan,
        body.nilaiKemurnianEmas,
        body.hargaEmasPerGram ?? '',
        body.hargaEmasStatus,
        JSON.stringify(body.transaction_ids ?? []),
      ]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (err) {
    console.error('POST /api/locked-snapshots error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
