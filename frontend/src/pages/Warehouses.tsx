import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { Warehouse } from '../lib/types';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';

const empty = { name: '', location: '', manager_name: '', phone: '' };

export default function Warehouses() {
  const [rows, setRows] = useState<Warehouse[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(empty);

  const load = () => api.get<Warehouse[]>('/warehouses').then(setRows);
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (editing.warehouse_id) await api.put(`/warehouses/${editing.warehouse_id}`, editing);
    else await api.post('/warehouses', editing);
    setOpen(false); load();
  };

  const remove = async (id: number) => {
    if (!confirm('Delete this warehouse?')) return;
    await api.delete(`/warehouses/${id}`); load();
  };

  return (
    <div>
      <PageHeader
        title="Warehouses"
        subtitle={`${rows.length} warehouses`}
        actions={<button onClick={() => { setEditing(empty); setOpen(true); }} className="btn-primary"><Plus className="w-4 h-4" />New Warehouse</button>}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rows.map(w => (
          <div key={w.warehouse_id} className="card p-5">
            <div className="flex justify-between items-start">
              <div>
                <div className="font-semibold text-slate-900">{w.name}</div>
                <div className="text-sm text-slate-500 mt-1">{w.location}</div>
                <div className="text-sm text-slate-500">Manager: {w.manager_name}</div>
                <div className="text-sm text-slate-500">Phone: {w.phone}</div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => { setEditing({ ...w }); setOpen(true); }} className="btn-ghost p-1.5"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => remove(w.warehouse_id)} className="btn-ghost p-1.5 text-rose-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t grid grid-cols-2 gap-2">
              <div>
                <div className="text-xs text-slate-500">Products</div>
                <div className="text-lg font-bold text-slate-900">{w.products_count}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Total Items</div>
                <div className="text-lg font-bold text-emerald-600">{w.total_items}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing.warehouse_id ? 'Edit Warehouse' : 'Add Warehouse'}
        footer={
          <>
            <button onClick={() => setOpen(false)} className="btn-ghost">Cancel</button>
            <button onClick={save} className="btn-primary">Save</button>
          </>
        }
      >
        <div className="space-y-3">
          <div><label className="label">Name</label>
            <input className="input" value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} /></div>
          <div><label className="label">Location</label>
            <input className="input" value={editing.location} onChange={e => setEditing({ ...editing, location: e.target.value })} /></div>
          <div><label className="label">Manager Name</label>
            <input className="input" value={editing.manager_name ?? ''} onChange={e => setEditing({ ...editing, manager_name: e.target.value })} /></div>
          <div><label className="label">Phone</label>
            <input className="input" value={editing.phone ?? ''} onChange={e => setEditing({ ...editing, phone: e.target.value })} /></div>
        </div>
      </Modal>
    </div>
  );
}
