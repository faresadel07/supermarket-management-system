import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { api } from '../lib/api';
import { Product, Category } from '../lib/types';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';

const empty = {
  name: '', description: '', category_id: 0, unit_price: 0, unit: 'piece', barcode: '',
};

export default function Products() {
  const [products, setProducts]   = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(empty);

  const load = async () => {
    const [p, c] = await Promise.all([
      api.get<Product[]>('/products'),
      api.get<Category[]>('/categories'),
    ]);
    setProducts(p); setCategories(c);
  };
  useEffect(() => { load(); }, []);

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.category_name || '').toLowerCase().includes(search.toLowerCase())
  );

  const openNew  = () => { setEditing({ ...empty, category_id: categories[0]?.category_id ?? 0 }); setOpen(true); };
  const openEdit = (p: Product) => { setEditing({ ...p }); setOpen(true); };

  const save = async () => {
    if (editing.product_id) {
      await api.put(`/products/${editing.product_id}`, editing);
    } else {
      await api.post('/products', editing);
    }
    setOpen(false); load();
  };

  const remove = async (id: number) => {
    if (!confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`); load();
  };

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle={`${products.length} products in catalog`}
        actions={<button onClick={openNew} className="btn-primary"><Plus className="w-4 h-4" />New Product</button>}
      />

      <div className="card mb-4 p-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Search by name or category…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Unit</th>
              <th>Total Stock</th>
              <th>Barcode</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.product_id}>
                <td className="font-medium text-slate-900">{p.name}</td>
                <td>{p.category_name}</td>
                <td className="font-semibold text-emerald-600">{Number(p.unit_price).toFixed(2)} JOD</td>
                <td className="text-slate-500">{p.unit}</td>
                <td>
                  <span className={`badge ${Number(p.total_stock) < 20 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {p.total_stock}
                  </span>
                </td>
                <td className="text-xs text-slate-500">{p.barcode}</td>
                <td className="text-right">
                  <button onClick={() => openEdit(p)} className="btn-ghost p-1.5"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => remove(p.product_id)} className="btn-ghost p-1.5 text-rose-600"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
            {!filtered.length && (
              <tr><td colSpan={7} className="text-center py-8 text-slate-500">No products found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing.product_id ? 'Edit Product' : 'Add Product'}
        footer={
          <>
            <button onClick={() => setOpen(false)} className="btn-ghost">Cancel</button>
            <button onClick={save} className="btn-primary">Save</button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="label">Name</label>
            <input className="input" value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="label">Description</label>
            <input className="input" value={editing.description ?? ''} onChange={e => setEditing({ ...editing, description: e.target.value })} />
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" value={editing.category_id} onChange={e => setEditing({ ...editing, category_id: Number(e.target.value) })}>
              {categories.map(c => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Unit</label>
            <input className="input" value={editing.unit} onChange={e => setEditing({ ...editing, unit: e.target.value })} />
          </div>
          <div>
            <label className="label">Price (JOD)</label>
            <input type="number" step="0.01" className="input" value={editing.unit_price} onChange={e => setEditing({ ...editing, unit_price: Number(e.target.value) })} />
          </div>
          <div>
            <label className="label">Barcode</label>
            <input className="input" value={editing.barcode ?? ''} onChange={e => setEditing({ ...editing, barcode: e.target.value })} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
