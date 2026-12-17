import { useEffect, useState } from 'react';
import { Package, Users, ShoppingCart, DollarSign, AlertTriangle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';
import { api } from '../lib/api';
import { DashboardData } from '../lib/types';
import StatCard from '../components/StatCard';
import PageHeader from '../components/PageHeader';

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<DashboardData>('/reports/dashboard')
      .then(setData).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-500">Loading…</div>;
  if (!data)   return <div className="text-rose-600">Failed to load dashboard</div>;

  const sales = [...data.dailySales].reverse().map(d => ({
    date: d.sale_date.slice(5),
    revenue: Number(d.revenue),
    orders: d.orders_count,
  }));

  const categoryBars = data.salesByCategory.slice(0, 8).map(c => ({
    category: c.category, revenue: Number(c.revenue),
  }));

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Business overview & key metrics" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatCard title="Products"      value={data.kpis.total_products}  icon={Package}      color="brand" />
        <StatCard title="Customers"     value={data.kpis.total_customers} icon={Users}        color="violet" />
        <StatCard title="Orders"        value={data.kpis.total_orders}    icon={ShoppingCart} color="emerald" />
        <StatCard title="Revenue (JOD)" value={Number(data.kpis.total_revenue).toFixed(2)} icon={DollarSign} color="amber" />
        <StatCard title="Low Stock"     value={data.kpis.low_stock_count} icon={AlertTriangle} color="rose" hint="Below reorder level" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="card p-5 lg:col-span-2">
          <h3 className="font-semibold text-slate-900 mb-4">Daily Sales (last 14 days)</h3>
          <div style={{ height: 280 }}>
            <ResponsiveContainer>
              <LineChart data={sales}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-slate-900 mb-4">Top Customers</h3>
          <ul className="space-y-3">
            {data.topCustomers.map((c, i) => (
              <li key={c.customer_id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-sm font-semibold">
                    {i + 1}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-900">{c.full_name}</div>
                    <div className="text-xs text-slate-500">{c.total_orders} orders</div>
                  </div>
                </div>
                <div className="text-sm font-semibold text-emerald-600">
                  {Number(c.total_spent).toFixed(2)} JOD
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold text-slate-900 mb-4">Revenue by Category</h3>
        <div style={{ height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={categoryBars}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
              <XAxis dataKey="category" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
