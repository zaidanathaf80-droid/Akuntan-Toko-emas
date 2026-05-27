'use client';
import { Pie, Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
} from 'chart.js';
import { formatCurrency } from '@/utils/formatCurrency';

ChartJS.register(ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale, PointElement, LineElement, Filler);

export default function Charts({ income, expense, period, transactions, allTransactions = [], theme = 'light' }) {
  const safeAllTransactions = Array.isArray(allTransactions) ? allTransactions : [];
  const total = income + expense;
  const incomePercentage = total > 0 ? Math.round((income / total) * 100) : 0;
  const expensePercentage = total > 0 ? Math.round((expense / total) * 100) : 0;

  const rawCategoryData = transactions.reduce((acc, t) => {
    const category = t.category.toLowerCase();
    if (!acc[category]) acc[category] = { total: 0, type: t.type };
    acc[category].total += t.amount;
    return acc;
  }, {});

  const categoryLabels = Object.keys(rawCategoryData);
  const categoryValues = Object.values(rawCategoryData).map((d) => d.total);
  const categoryColors = categoryLabels.map((_, i) => `hsl(${(i * 360) / categoryLabels.length}, 70%, 50%)`);

  const generateTimeSeriesData = () => {
    const now = new Date();
    let labels = [], incomeData = [], expenseData = [];

    if (period === 'daily') {
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(now.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        const dayT = safeAllTransactions.filter((t) => t.date.startsWith(dateStr));
        incomeData.push(dayT.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0));
        expenseData.push(dayT.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0));
      }
    } else if (period === 'monthly') {
      for (let i = 11; i >= 0; i--) {
        const date = new Date(now);
        date.setMonth(now.getMonth() - i);
        const year = date.getFullYear(), month = date.getMonth();
        labels.push(date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' }));
        const mT = safeAllTransactions.filter((t) => { const d = new Date(t.date); return d.getFullYear() === year && d.getMonth() === month; });
        incomeData.push(mT.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0));
        expenseData.push(mT.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0));
      }
    } else {
      for (let i = 4; i >= 0; i--) {
        const year = now.getFullYear() - i;
        labels.push(year.toString());
        const yT = safeAllTransactions.filter((t) => new Date(t.date).getFullYear() === year);
        incomeData.push(yT.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0));
        expenseData.push(yT.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0));
      }
    }
    return { labels, incomeData, expenseData };
  };

  const { labels: timeLabels, incomeData, expenseData } = generateTimeSeriesData();
  const periodLabel = period === 'daily' ? 'Harian' : period === 'monthly' ? 'Bulanan' : 'Tahunan';

  return (
    <div className={`${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'} rounded-3xl p-8 shadow-sm`}>
      <h2 className={`text-2xl font-bold mb-8 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Analisis Keuangan</h2>

      <div className="mb-8">
        <h3 className={`text-lg font-semibold mb-6 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'}`}>
          Tren Pemasukan vs Pengeluaran ({periodLabel})
        </h3>
        <div className="h-64">
          <Line
            data={{
              labels: timeLabels,
              datasets: [
                { label: 'Pemasukan', data: incomeData, borderColor: 'rgba(34,197,94,1)', backgroundColor: 'rgba(34,197,94,0.1)', tension: 0.4, fill: true },
                { label: 'Pengeluaran', data: expenseData, borderColor: 'rgba(239,68,68,1)', backgroundColor: 'rgba(239,68,68,0.1)', tension: 0.4, fill: true },
              ],
            }}
            options={{
              responsive: true, maintainAspectRatio: false,
              plugins: { legend: { position: 'top' }, tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: Rp ${formatCurrency(ctx.parsed.y)}` } } },
              scales: { y: { beginAtZero: true, ticks: { callback: (v) => 'Rp ' + formatCurrency(v) } } },
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div>
          <h3 className={`text-lg font-semibold mb-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'}`}>Rincian Kategori</h3>
          <div className="relative h-64">
            <Pie
              data={{
                labels: categoryLabels.map((l) => l.charAt(0).toUpperCase() + l.slice(1)),
                datasets: [{ data: categoryValues, backgroundColor: categoryColors, borderColor: categoryColors.map((c) => c.replace('50%', '70%')), borderWidth: 2 }],
              }}
              options={{
                responsive: true, maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'bottom', labels: { padding: 20, usePointStyle: true, font: { size: 12, weight: 'bold' } } },
                  tooltip: { callbacks: { label: (ctx) => { const t = ctx.dataset.data.reduce((a, b) => a + b, 0); const p = Math.round((ctx.parsed / t) * 100); return `${ctx.label}: Rp ${formatCurrency(ctx.parsed)} (${p}%)`; } } },
                },
              }}
            />
          </div>
        </div>
      </div>

      <div className={`mt-8 pt-8 border-t ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
        <h3 className={`text-lg font-semibold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Ringkasan Keuangan</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className={`${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gradient-to-br from-green-50 to-green-100 border-green-200'} rounded-2xl p-6 border`}>
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center"><span className="text-white text-lg">📈</span></div>
              <div>
                <p className={`text-sm font-medium ${theme === 'dark' ? 'text-green-400' : 'text-green-700'}`}>Total Pemasukan</p>
                <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-green-300' : 'text-green-800'}`}>Rp {formatCurrency(income)}</p>
              </div>
            </div>
            <p className={`text-sm ${theme === 'dark' ? 'text-green-300' : 'text-green-600'}`}>{incomePercentage}% dari total</p>
          </div>
          <div className={`${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gradient-to-br from-red-50 to-red-100 border-red-200'} rounded-2xl p-6 border`}>
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center"><span className="text-white text-lg">📉</span></div>
              <div>
                <p className={`text-sm font-medium ${theme === 'dark' ? 'text-red-400' : 'text-red-700'}`}>Total Pengeluaran</p>
                <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-red-300' : 'text-red-800'}`}>Rp {formatCurrency(expense)}</p>
              </div>
            </div>
            <p className={`text-sm ${theme === 'dark' ? 'text-red-300' : 'text-red-600'}`}>{expensePercentage}% dari total</p>
          </div>
          <div className={`rounded-2xl p-6 border ${income - expense >= 0 ? (theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200') : (theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200')}`}>
            <div className="flex items-center space-x-3 mb-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${income - expense >= 0 ? 'bg-blue-500' : 'bg-orange-500'}`}><span className="text-white text-lg">💰</span></div>
              <div>
                <p className={`text-sm font-medium ${income - expense >= 0 ? (theme === 'dark' ? 'text-blue-400' : 'text-blue-700') : (theme === 'dark' ? 'text-orange-400' : 'text-orange-700')}`}>Saldo saat ini</p>
                <p className={`text-2xl font-bold ${income - expense >= 0 ? (theme === 'dark' ? 'text-blue-300' : 'text-blue-800') : (theme === 'dark' ? 'text-orange-300' : 'text-orange-800')}`}>Rp {formatCurrency(income - expense)}</p>
              </div>
            </div>
            <p className={`text-sm ${income - expense >= 0 ? (theme === 'dark' ? 'text-blue-300' : 'text-blue-600') : (theme === 'dark' ? 'text-orange-300' : 'text-orange-600')}`}>{income - expense >= 0 ? 'Saldo positif' : 'Saldo negatif'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
