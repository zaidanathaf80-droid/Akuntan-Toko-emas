import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/locked-snapshots/trash/list
export async function GET() {
  try {
    const result = await query(
      `SELECT * FROM locked_snapshots WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC`,
      []
    );
    return NextResponse.json(result.rows, { status: 200 });
  } catch (err) {
    console.error('GET /api/locked-snapshots/trash/list error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
