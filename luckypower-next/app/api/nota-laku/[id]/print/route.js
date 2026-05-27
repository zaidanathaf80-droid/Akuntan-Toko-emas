import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// POST /api/nota-laku/:id/print
export async function POST(request, { params }) {
  try {
    const { id } = await params;

    const existing = await query(
      `SELECT * FROM nota_lakus WHERE id = $1 AND deleted_at IS NULL`,
      [id]
    );

    if (existing.rows.length === 0) {
      return NextResponse.json({ message: 'Nota not found' }, { status: 404 });
    }

    const now = new Date().toISOString();

    // Mark as printed dan soft delete
    await query(
      `UPDATE nota_lakus SET is_printed = true, printed_at = $1, deleted_at = $2, updated_at = $3 WHERE id = $4`,
      [now, now, now, id]
    );

    return NextResponse.json({
      message: 'Nota marked as printed and reset',
      printed_at: now,
    }, { status: 200 });
  } catch (err) {
    console.error('POST /api/nota-laku/[id]/print error:', err);
    return NextResponse.json({ message: 'Failed to mark as printed', error: err.message }, { status: 500 });
  }
}
