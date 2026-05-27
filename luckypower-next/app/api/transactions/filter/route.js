import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// POST /api/transactions/filter
export async function POST(request) {
  try {
    const body = await request.json();

    let sql = 'SELECT * FROM transactions WHERE 1=1';
    const values = [];
    let idx = 1;

    if (body.type) {
      sql += ` AND type = $${idx++}`;
      values.push(body.type);
    }

    if (body.category) {
      sql += ` AND LOWER(category) LIKE $${idx++}`;
      values.push(`%${body.category.toLowerCase()}%`);
    }

    if (body.startDate) {
      sql += ` AND date::date >= $${idx++}`;
      values.push(body.startDate);
    }

    if (body.endDate) {
      sql += ` AND date::date <= $${idx++}`;
      values.push(body.endDate);
    }

    if (body.minAmount !== undefined && body.minAmount !== null) {
      sql += ` AND amount >= $${idx++}`;
      values.push(body.minAmount);
    }

    if (body.maxAmount !== undefined && body.maxAmount !== null) {
      sql += ` AND amount <= $${idx++}`;
      values.push(body.maxAmount);
    }

    sql += ' ORDER BY date DESC';

    const result = await query(sql, values);
    return NextResponse.json(result.rows, { status: 200 });
  } catch (err) {
    console.error('POST /api/transactions/filter error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
