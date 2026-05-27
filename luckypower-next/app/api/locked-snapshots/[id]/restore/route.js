import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// POST /api/locked-snapshots/:id/restore
export async function POST(request, { params }) {
  try {
    const { id } = await params;

    const existing = await query(
      `SELECT * FROM locked_snapshots WHERE id = $1`,
      [id]
    );

    if (existing.rows.length === 0) {
      return NextResponse.json({ message: 'Snapshot not found', statusCode: 404 }, { status: 404 });
    }

    const result = await query(
      `UPDATE locked_snapshots SET deleted_at=NULL, updated_at=NOW() WHERE id=$1 RETURNING *`,
      [id]
    );

    return NextResponse.json({
      message: 'Snapshot restored successfully',
      statusCode: 200,
      data: result.rows[0],
    }, { status: 200 });
  } catch (err) {
    console.error('POST /api/locked-snapshots/[id]/restore error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
