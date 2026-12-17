import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Eye } from 'lucide-react';
import { api } from '../lib/api';
import { Order } from '../lib/types';
import PageHeader from '../components/PageHeader';

const statusColors: Record<string, string> = {
  pending:   'bg-amber-100 text-amber-700',
  paid:      'bg-blue-100 text-blue-700',
  shipped:   'bg-indigo-100 text-indigo-700',
  delivered: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-rose-100 text-rose-700',
};

export default function Orders() {
  const [rows, setRows] = useState<Order[]>([]);

  const load = () => api.get<Order[]>('/orders').then(setRows);
  useEffect(() => { load(); }, []);

  const updateStatus = async (id: number, status: string) => {
    await api.patch(`/orders/${id}/status`, { status }); load();
  };

  return (
    <div>
      <PageHeader
        title="Orders"
        subtitle={`${rows.length} orders recorded`}
        actions={<Link to="/orders/new" className="btn-primary"><Plus className="w-4 h-4" />New Order</Link>}
      />

      <div className="card overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Customer</th>
              <th>Warehouse</th>
              <th>Channel</th>
              <th>Date</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(o => (
              <tr key={o.order_id}>
                <td className="font-semibold text-slate-900">#{o.order_id}</td>
                <td>{o.customer_name}</td>
                <td className="text-slate-500">{o.warehouse_name}</td>
                <td><span className="badge bg-slate-100 text-slate-700">{o.channel}</span></td>
                <td className="text-slate-500 text-xs">{o.order_date}</td>
                <td>{o.items_count}</td>
                <td className="font-semibold text-emerald-600">{Number(o.total_amount).toFixed(2)} JOD</td>
                <td>
                  <select
                    value={o.status}
                    onChange={e => updateStatus(o.order_id, e.target.value)}
                    className={`text-xs rounded-full px-2 py-1 border-0 font-medium ${statusColors[o.status]}`}
                  >
                    <option value="pending">pending</option>
                    <option value="paid">paid</option>
                    <option value="shipped">shipped</option>
                    <option value="delivered">delivered</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </td>
                <td className="text-right">
                  <Link to={`/orders/${o.order_id}`} className="btn-ghost p-1.5 inline-flex"><Eye className="w-4 h-4" /></Link>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={9} className="text-center py-8 text-slate-500">No orders yet</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
