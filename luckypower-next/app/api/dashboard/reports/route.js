import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/dashboard/reports
export async function GET() {
  try {
    const incomeResult = await query(
      `SELECT COALESCE(SUM(amount),0) as total FROM transactions WHERE type='income'`,
      []
    );
    const expenseResult = await query(
      `SELECT COALESCE(SUM(amount),0) as total FROM transactions WHERE type='expense'`,
      []
    );

    const totalIncome = parseFloat(incomeResult.rows[0].total);
    const totalExpense = parseFloat(expenseResult.rows[0].total);
    const netBalance = totalIncome - totalExpense;

    // Categories breakdown
    const catResult = await query(
      `SELECT category, type, SUM(amount) as amount FROM transactions GROUP BY category, type`,
      []
    );

    const categoriesBreakdown = catResult.rows.map((row) => {
      const total = row.type === 'income' ? totalIncome : totalExpense;
      const percentage = total > 0 ? Math.round((parseFloat(row.amount) / total) * 10000) / 100 : 0;
      return {
        category: row.category,
        type: row.type,
        amount: parseFloat(row.amount),
        percentage,
      };
    });

    // Monthly trend - PostgreSQL compatible (TO_CHAR instead of DATE_FORMAT)
    const trendResult = await query(
      `SELECT TO_CHAR(date, 'YYYY-MM') as month, type, SUM(amount) as total
       FROM transactions
       GROUP BY month, type
       ORDER BY month ASC`,
      []
    );

    const trendMap = {};
    trendResult.rows.forEach((item) => {
      const month = item.month;
      if (!trendMap[month]) {
        trendMap[month] = { month, income: 0, expense: 0 };
      }
      if (item.type === 'income') {
        trendMap[month].income = parseFloat(item.total);
      } else {
        trendMap[month].expense = parseFloat(item.total);
      }
    });

    return NextResponse.json({
      totalIncome,
      totalExpense,
      netBalance,
      categoriesBreakdown,
      monthlyTrend: Object.values(trendMap),
    }, { status: 200 });
  } catch (err) {
    console.error('GET /api/dashboard/reports error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
