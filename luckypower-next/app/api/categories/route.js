import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/categories
export async function GET() {
  try {
    const incomeResult = await query(
      `SELECT DISTINCT category FROM transactions WHERE type='income' ORDER BY category`,
      []
    );
    const expenseResult = await query(
      `SELECT DISTINCT category FROM transactions WHERE type='expense' ORDER BY category`,
      []
    );

    return NextResponse.json({
      income: incomeResult.rows.map((r) => r.category),
      expense: expenseResult.rows.map((r) => r.category),
    }, { status: 200 });
  } catch (err) {
    console.error('GET /api/categories error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
