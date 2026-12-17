import { useEffect, useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../lib/api';
import PageHeader from '../components/PageHeader';

export default function Reports() {
  const [daily, setDaily]       = useState<any[]>([]);
  const [top, setTop]           = useState<any[]>([]);
  const [byCat, setByCat]       = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      api.get<any[]>('/reports/daily-sales'),
      api.get<any[]>('/reports/top-customers'),
      api.get<any[]>('/reports/sales-by-category'),
    ]).then(([d, t, c]) => { setDaily(d.reverse()); setTop(t); setByCat(c); });
  }, []);

  const dailyData = daily.map(d => ({
    date: d.sale_date?.slice(5),
    revenue: Number(d.revenue),
    orders: d.orders_count,
  }));

  return (
    <div>
      <PageHeader title="Reports" subtitle="Generated from SQL views & stored procedures" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="card p-5">
          <h3 className="font-semibold mb-3 text-slate-900">Daily Revenue</h3>
          <div style={{ height: 260 }}>
            <ResponsiveContainer>
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="text-xs text-slate-500 mt-2">SQL View: <code>v_daily_sales</code></div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold mb-3 text-slate-900">Daily Orders Count</h3>
          <div style={{ height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="orders" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card overflow-hidden">
          <div className="p-5 border-b">
            <h3 className="font-semibold text-slate-900">Top 20 Customers</h3>
            <div className="text-xs text-slate-500 mt-1">SQL View: <code>v_top_customers</code></div>
          </div>
          <table className="table">
            <thead>
              <tr><th>#</th><th>Customer</th><th>Orders</th><th>Total Spent</th></tr>
            </thead>
            <tbody>
              {top.map((c, i) => (
                <tr key={c.customer_id}>
                  <td className="font-semibold">{i + 1}</td>
                  <td>{c.full_name}</td>
                  <td>{c.total_orders}</td>
                  <td className="text-emerald-600 font-semibold">{Number(c.total_spent).toFixed(2)} JOD</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card overflow-hidden">
          <div className="p-5 border-b">
            <h3 className="font-semibold text-slate-900">Sales by Category (Monthly)</h3>
            <div className="text-xs text-slate-500 mt-1">SQL View: <code>v_sales_by_category</code></div>
          </div>
          <table className="table">
            <thead>
              <tr><th>Category</th><th>Month</th><th>Units</th><th>Revenue</th></tr>
            </thead>
            <tbody>
              {byCat.map((c, i) => (
                <tr key={i}>
                  <td className="font-medium">{c.category}</td>
                  <td className="text-slate-500">{c.month}</td>
                  <td>{c.units_sold}</td>
                  <td className="text-emerald-600 font-semibold">{Number(c.revenue).toFixed(2)} JOD</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
