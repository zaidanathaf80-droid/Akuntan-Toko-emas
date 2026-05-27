import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/dashboard/summary?period=monthly
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'monthly';

    const now = new Date();
    let startDate;

    if (period === 'daily') {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (period === 'yearly') {
      startDate = new Date(now.getFullYear(), 0, 1);
    } else {
      // monthly
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const startISO = startDate.toISOString();

    const incomeResult = await query(
      `SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type='income' AND date >= $1`,
      [startISO]
    );

    const expenseResult = await query(
      `SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type='expense' AND date >= $1`,
      [startISO]
    );

    const countResult = await query(
      `SELECT COUNT(*) as count FROM transactions WHERE date >= $1`,
      [startISO]
    );

    const incomeByType = await query(
      `SELECT category, SUM(amount) as total FROM transactions WHERE type='income' AND date >= $1 GROUP BY category`,
      [startISO]
    );

    const expenseByType = await query(
      `SELECT category, SUM(amount) as total FROM transactions WHERE type='expense' AND date >= $1 GROUP BY category`,
      [startISO]
    );

    const totalIncome = parseFloat(incomeResult.rows[0].total);
    const totalExpense = parseFloat(expenseResult.rows[0].total);

    const incomeByTypeMap = {};
    incomeByType.rows.forEach((r) => { incomeByTypeMap[r.category] = parseFloat(r.total); });

    const expenseByTypeMap = {};
    expenseByType.rows.forEach((r) => { expenseByTypeMap[r.category] = parseFloat(r.total); });

    return NextResponse.json({
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
      transactionCount: parseInt(countResult.rows[0].count),
      currentPeriod: period,
      incomeByType: incomeByTypeMap,
      expenseByType: expenseByTypeMap,
    }, { status: 200 });
  } catch (err) {
    console.error('GET /api/dashboard/summary error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
