import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// PUT /api/locked-snapshots/:id
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await query(
      `SELECT * FROM locked_snapshots WHERE id = $1 AND deleted_at IS NULL`,
      [id]
    );

    if (existing.rows.length === 0) {
      return NextResponse.json({ message: 'Snapshot not found', statusCode: 404 }, { status: 404 });
    }

    const t = existing.rows[0];
    const hargaEmasPerGram = 'hargaEmasPerGram' in body ? (body.hargaEmasPerGram ?? '') : t.hargaEmasPerGram;
    const hargaEmasStatus = body.hargaEmasStatus !== undefined ? body.hargaEmasStatus : t.hargaEmasStatus;

    const result = await query(
      `UPDATE locked_snapshots SET "hargaEmasPerGram"=$1, "hargaEmasStatus"=$2, updated_at=NOW() WHERE id=$3 RETURNING *`,
      [hargaEmasPerGram, hargaEmasStatus, id]
    );

    return NextResponse.json(result.rows[0], { status: 200 });
  } catch (err) {
    console.error('PUT /api/locked-snapshots/[id] error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

// DELETE /api/locked-snapshots/:id (soft delete)
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    const existing = await query(
      `SELECT * FROM locked_snapshots WHERE id = $1 AND deleted_at IS NULL`,
      [id]
    );

    if (existing.rows.length === 0) {
      return NextResponse.json({ message: 'Snapshot not found', statusCode: 404 }, { status: 404 });
    }

    const now = new Date().toISOString();
    await query(
      `UPDATE locked_snapshots SET deleted_at=$1, updated_at=$2 WHERE id=$3`,
      [now, now, id]
    );

    return NextResponse.json({
      message: 'Snapshot deleted successfully',
      statusCode: 200,
      deleted_at: now,
    }, { status: 200 });
  } catch (err) {
    console.error('DELETE /api/locked-snapshots/[id] error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
