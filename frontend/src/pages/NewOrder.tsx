import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import { api } from '../lib/api';
import { Customer, Product, Warehouse } from '../lib/types';
import PageHeader from '../components/PageHeader';

interface Line { product_id: number; quantity: number; }

export default function NewOrder() {
  const navigate = useNavigate();
  const [customers, setCustomers]   = useState<Customer[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts]     = useState<Product[]>([]);

  const [customerId, setCustomerId]   = useState<number>(0);
  const [warehouseId, setWarehouseId] = useState<number>(0);
  const [channel, setChannel]         = useState<'online'|'in_store'>('online');
  const [lines, setLines]             = useState<Line[]>([{ product_id: 0, quantity: 1 }]);
  const [error, setError]             = useState('');
  const [submitting, setSubmitting]   = useState(false);

  useEffect(() => {
    Promise.all([
      api.get<Customer[]>('/customers'),
      api.get<Warehouse[]>('/warehouses'),
      api.get<Product[]>('/products'),
    ]).then(([cs, ws, ps]) => {
      setCustomers(cs); setWarehouses(ws); setProducts(ps);
      setCustomerId(cs[0]?.customer_id ?? 0);
      setWarehouseId(ws[0]?.warehouse_id ?? 0);
      setLines([{ product_id: ps[0]?.product_id ?? 0, quantity: 1 }]);
    });
  }, []);

  const getPrice = (pid: number) =>
    Number(products.find(p => p.product_id === pid)?.unit_price ?? 0);

  const total = lines.reduce((s, l) => s + getPrice(l.product_id) * l.quantity, 0);

  const submit = async () => {
    setError('');
    if (!customerId || !warehouseId) return setError('Customer & warehouse required');
    if (!lines.every(l => l.product_id && l.quantity > 0))
      return setError('All lines must have product and quantity');

    setSubmitting(true);
    try {
      const { order_id } = await api.post<{ order_id: number }>('/orders', {
        customer_id: customerId, warehouse_id: warehouseId, channel, items: lines,
      });
      navigate(`/orders/${order_id}`);
    } catch (e: any) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  return (
    <div>
      <PageHeader
        title="New Order"
        subtitle="Place a new order — stock is validated & reserved via stored procedure"
        actions={<button onClick={() => navigate(-1)} className="btn-ghost"><ArrowLeft className="w-4 h-4" />Back</button>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card p-5 lg:col-span-2">
          <h3 className="font-semibold mb-4 text-slate-900">Order Info</h3>
          <div className="grid grid-cols-2 gap-3 mb-5">
            <div>
              <label className="label">Customer</label>
              <select className="input" value={customerId} onChange={e => setCustomerId(Number(e.target.value))}>
                {customers.map(c => <option key={c.customer_id} value={c.customer_id}>{c.full_name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Warehouse</label>
              <select className="input" value={warehouseId} onChange={e => setWarehouseId(Number(e.target.value))}>
                {warehouses.map(w => <option key={w.warehouse_id} value={w.warehouse_id}>{w.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Channel</label>
              <select className="input" value={channel} onChange={e => setChannel(e.target.value as any)}>
                <option value="online">online</option>
                <option value="in_store">in-store</option>
              </select>
            </div>
          </div>

          <h3 className="font-semibold mb-3 text-slate-900">Items</h3>
          <div className="space-y-2">
            {lines.map((l, i) => (
              <div key={i} className="flex gap-2">
                <select
                  className="input flex-1"
                  value={l.product_id}
                  onChange={e => { const v = [...lines]; v[i].product_id = Number(e.target.value); setLines(v); }}
                >
                  {products.map(p => (
                    <option key={p.product_id} value={p.product_id}>
                      {p.name} — {Number(p.unit_price).toFixed(2)} JOD
                    </option>
                  ))}
                </select>
                <input
                  type="number" min={1}
                  className="input w-24"
                  value={l.quantity}
                  onChange={e => { const v = [...lines]; v[i].quantity = Number(e.target.value); setLines(v); }}
                />
                <div className="flex items-center text-sm text-slate-600 w-24 justify-end">
                  {(getPrice(l.product_id) * l.quantity).toFixed(2)}
                </div>
                <button onClick={() => setLines(lines.filter((_, x) => x !== i))} className="btn-ghost p-2 text-rose-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={() => setLines([...lines, { product_id: products[0]?.product_id ?? 0, quantity: 1 }])}
            className="btn-ghost mt-3"
          >
            <Plus className="w-4 h-4" /> Add Line
          </button>
        </div>

        <div className="card p-5 h-fit">
          <h3 className="font-semibold mb-4 text-slate-900">Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Items</span><span>{lines.length}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Units</span>
              <span>{lines.reduce((s, l) => s + l.quantity, 0)}</span>
            </div>
            <div className="border-t pt-3 mt-3 flex justify-between items-center">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-bold text-emerald-600">{total.toFixed(2)} JOD</span>
            </div>
          </div>

          {error && <div className="mt-4 text-sm text-rose-600 bg-rose-50 p-3 rounded-lg">{error}</div>}

          <button onClick={submit} disabled={submitting} className="btn-primary w-full justify-center mt-5">
            {submitting ? 'Placing…' : 'Place Order'}
          </button>
        </div>
      </div>
    </div>
  );
}
