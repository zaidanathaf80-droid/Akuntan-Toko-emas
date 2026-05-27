import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

function getPeriodDates(period, now, isPrevious = false) {
  const d = new Date(now);
  if (isPrevious) {
    if (period === 'daily') d.setDate(d.getDate() - 1);
    else if (period === 'yearly') d.setFullYear(d.getFullYear() - 1);
    else d.setMonth(d.getMonth() - 1);
  }

  let start, end;
  if (period === 'daily') {
    start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
  } else if (period === 'yearly') {
    start = new Date(d.getFullYear(), 0, 1);
    end = new Date(d.getFullYear(), 11, 31, 23, 59, 59, 999);
  } else {
    start = new Date(d.getFullYear(), d.getMonth(), 1);
    end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
  }

  return { start: start.toISOString(), end: end.toISOString() };
}

// GET /api/dashboard/stats?period=monthly
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'monthly';
    const now = new Date();

    const current = getPeriodDates(period, now, false);
    const previous = getPeriodDates(period, now, true);

    const getStats = async (start, end) => {
      const income = await query(
        `SELECT COALESCE(SUM(amount),0) as total FROM transactions WHERE type='income' AND date BETWEEN $1 AND $2`,
        [start, end]
      );
      const expense = await query(
        `SELECT COALESCE(SUM(amount),0) as total FROM transactions WHERE type='expense' AND date BETWEEN $1 AND $2`,
        [start, end]
      );
      const count = await query(
        `SELECT COUNT(*) as count FROM transactions WHERE date BETWEEN $1 AND $2`,
        [start, end]
      );
      return {
        income: parseFloat(income.rows[0].total),
        expense: parseFloat(expense.rows[0].total),
        transactionCount: parseInt(count.rows[0].count),
      };
    };

    const [curr, prev] = await Promise.all([
      getStats(current.start, current.end),
      getStats(previous.start, previous.end),
    ]);

    const incomeChange = prev.income > 0
      ? Math.round(((curr.income - prev.income) / prev.income) * 10000) / 100
      : 0;

    const expenseChange = prev.expense > 0
      ? Math.round(((curr.expense - prev.expense) / prev.expense) * 10000) / 100
      : 0;

    return NextResponse.json({
      period,
      currentPeriodStats: {
        income: curr.income,
        expense: curr.expense,
        balance: curr.income - curr.expense,
        transactionCount: curr.transactionCount,
      },
      previousPeriodStats: {
        income: prev.income,
        expense: prev.expense,
        balance: prev.income - prev.expense,
        transactionCount: prev.transactionCount,
      },
      incomeChange,
      expenseChange,
    }, { status: 200 });
  } catch (err) {
    console.error('GET /api/dashboard/stats error:', err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
