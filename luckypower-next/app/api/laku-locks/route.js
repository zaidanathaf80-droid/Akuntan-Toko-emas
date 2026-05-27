import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/laku-locks
export async function GET() {
  try {
    const result = await query(
      `SELECT id FROM transactions WHERE is_laku_locked = true`,
      []
    );
    const ids = result.rows.map((r) => r.id);
    return NextResponse.json({ locked_ids: ids }, { status: 200 });
  } catch (err) {
    console.error('GET /api/laku-locks error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

// POST /api/laku-locks
export async function POST(request) {
  try {
    const body = await request.json();

    if (!body.ids || !Array.isArray(body.ids)) {
      return NextResponse.json({ message: 'ids harus berupa array', statusCode: 400 }, { status: 400 });
    }

    if (body.ids.length === 0) {
      return NextResponse.json({ message: 'ids tidak boleh kosong', statusCode: 400 }, { status: 400 });
    }

    // Validasi semua id adalah integer
    const ids = body.ids.map((id) => parseInt(id));
    if (ids.some(isNaN)) {
      return NextResponse.json({ message: 'Semua id harus berupa integer', statusCode: 400 }, { status: 400 });
    }

    // Update is_laku_locked = true untuk semua id
    const placeholders = ids.map((_, i) => `$${i + 1}`).join(',');
    await query(
      `UPDATE transactions SET is_laku_locked = true WHERE id IN (${placeholders})`,
      ids
    );

    const lockedResult = await query(
      `SELECT id FROM transactions WHERE is_laku_locked = true`,
      []
    );

    return NextResponse.json({
      message: 'Transactions locked successfully',
      locked_ids: lockedResult.rows.map((r) => r.id),
    }, { status: 200 });
  } catch (err) {
    console.error('POST /api/laku-locks error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
