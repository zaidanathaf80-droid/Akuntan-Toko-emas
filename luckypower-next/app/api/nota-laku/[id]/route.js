import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// DELETE /api/nota-laku/:id
export async function DELETE(request, { params }) {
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
    await query(
      `UPDATE nota_lakus SET deleted_at = $1, updated_at = $2 WHERE id = $3`,
      [now, now, id]
    );

    return NextResponse.json({ message: 'Nota deleted successfully' }, { status: 200 });
  } catch (err) {
    console.error('DELETE /api/nota-laku/[id] error:', err);
    return NextResponse.json({ message: 'Failed to delete nota', error: err.message }, { status: 500 });
  }
}
