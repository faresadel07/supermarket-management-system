import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../lib/api';
import { Order } from '../lib/types';
import PageHeader from '../components/PageHeader';

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => { api.get<Order>(`/orders/${id}`).then(setOrder); }, [id]);

  if (!order) return <div className="text-slate-500">Loading…</div>;

  return (
    <div>
      <PageHeader
        title={`Order #${order.order_id}`}
        subtitle={order.order_date}
        actions={<Link to="/orders" className="btn-ghost"><ArrowLeft className="w-4 h-4" />Back</Link>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        <div className="card p-5">
          <div className="text-xs uppercase text-slate-500 font-medium mb-2">Customer</div>
          <div className="font-semibold text-slate-900">{order.customer_name}</div>
          <div className="text-sm text-slate-500">{(order as any).email}</div>
          <div className="text-sm text-slate-500">{(order as any).phone}</div>
        </div>
        <div className="card p-5">
          <div className="text-xs uppercase text-slate-500 font-medium mb-2">Warehouse</div>
          <div className="font-semibold text-slate-900">{order.warehouse_name}</div>
          <div className="text-sm text-slate-500">Channel: {order.channel}</div>
          <div className="text-sm text-slate-500">Status: <b>{order.status}</b></div>
        </div>
        <div className="card p-5">
          <div className="text-xs uppercase text-slate-500 font-medium mb-2">Total</div>
          <div className="text-3xl font-bold text-emerald-600">{Number(order.total_amount).toFixed(2)} JOD</div>
          <div className="text-sm text-slate-500 mt-1">{order.items?.length} items</div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Unit</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {order.items?.map(it => (
              <tr key={it.order_item_id}>
                <td className="font-medium">{it.product_name}</td>
                <td className="text-slate-500">{it.unit}</td>
                <td>{it.quantity}</td>
                <td>{Number(it.unit_price).toFixed(2)} JOD</td>
                <td className="font-semibold text-emerald-600">{Number(it.subtotal).toFixed(2)} JOD</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
