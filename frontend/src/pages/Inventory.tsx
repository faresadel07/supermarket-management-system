import { useEffect, useState } from 'react';
import { PackagePlus, AlertTriangle } from 'lucide-react';
import { api } from '../lib/api';
import { InventoryRow, Product, Warehouse } from '../lib/types';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';

export default function Inventory() {
  const [rows, setRows]       = useState<InventoryRow[]>([]);
  const [low, setLow]         = useState<any[]>([]);
  const [products, setProducts]     = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ product_id: 0, warehouse_id: 0, quantity: 50 });

  const load = () => Promise.all([
    api.get<InventoryRow[]>('/inventory'),
    api.get<any[]>('/inventory/low-stock'),
    api.get<Product[]>('/products'),
    api.get<Warehouse[]>('/warehouses'),
  ]).then(([i, l, p, w]) => {
    setRows(i); setLow(l); setProducts(p); setWarehouses(w);
    setForm(f => ({ ...f, product_id: p[0]?.product_id ?? 0, warehouse_id: w[0]?.warehouse_id ?? 0 }));
  });

  useEffect(() => { load(); }, []);

  const restock = async () => {
    await api.post('/inventory/restock', form);
    setOpen(false); load();
  };

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle={`${rows.length} inventory records across warehouses`}
        actions={<button onClick={() => setOpen(true)} className="btn-primary"><PackagePlus className="w-4 h-4" />Restock</button>}
      />

      {low.length > 0 && (
        <div className="card p-4 mb-5 border-amber-200 bg-amber-50">
          <div className="flex items-center gap-2 text-amber-800 font-semibold mb-2">
            <AlertTriangle className="w-5 h-5" /> Low Stock Alerts ({low.length})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {low.slice(0, 6).map((l, i) => (
              <div key={i} className="text-sm bg-white rounded-lg p-3 border border-amber-200">
                <div className="font-medium text-slate-900">{l.product_name}</div>
                <div className="text-xs text-slate-500">{l.warehouse_name}</div>
                <div className="text-xs text-rose-600 font-medium">
                  {l.quantity} / {l.reorder_level} (short by {l.shortage})
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Warehouse</th>
              <th>Quantity</th>
              <th>Reorder Level</th>
              <th>Last Updated</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.inventory_id}>
                <td className="font-medium">{r.product_name}</td>
                <td className="text-slate-500">{r.warehouse_name}</td>
                <td className="font-semibold">{r.quantity}</td>
                <td>{r.reorder_level}</td>
                <td className="text-slate-500 text-xs">{r.last_updated}</td>
                <td>
                  {r.quantity === 0
                    ? <span className="badge bg-rose-100 text-rose-700">out of stock</span>
                    : r.quantity <= r.reorder_level
                      ? <span className="badge bg-amber-100 text-amber-700">low</span>
                      : <span className="badge bg-emerald-100 text-emerald-700">ok</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Restock Product"
        footer={
          <>
            <button onClick={() => setOpen(false)} className="btn-ghost">Cancel</button>
            <button onClick={restock} className="btn-primary">Add Stock</button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="label">Product</label>
            <select className="input" value={form.product_id} onChange={e => setForm({ ...form, product_id: Number(e.target.value) })}>
              {products.map(p => <option key={p.product_id} value={p.product_id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Warehouse</label>
            <select className="input" value={form.warehouse_id} onChange={e => setForm({ ...form, warehouse_id: Number(e.target.value) })}>
              {warehouses.map(w => <option key={w.warehouse_id} value={w.warehouse_id}>{w.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Quantity to add</label>
            <input type="number" min={1} className="input" value={form.quantity} onChange={e => setForm({ ...form, quantity: Number(e.target.value) })} />
          </div>
          <p className="text-xs text-slate-500">
            This uses the <code className="bg-slate-100 px-1 py-0.5 rounded">sp_restock_product</code> stored procedure.
          </p>
        </div>
      </Modal>
    </div>
  );
}
