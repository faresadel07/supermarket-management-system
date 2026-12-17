import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { api } from '../lib/api';
import { Customer } from '../lib/types';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';

const empty = { full_name: '', email: '', phone: '', address: '', city: '' };

export default function Customers() {
  const [rows, setRows] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(empty);

  const load = () => api.get<Customer[]>('/customers').then(setRows);
  useEffect(() => { load(); }, []);

  const filtered = rows.filter(c =>
    c.full_name.toLowerCase().includes(search.toLowerCase()) ||
    (c.email || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.city  || '').toLowerCase().includes(search.toLowerCase())
  );

  const save = async () => {
    if (editing.customer_id) {
      await api.put(`/customers/${editing.customer_id}`, editing);
    } else {
      await api.post('/customers', editing);
    }
    setOpen(false); load();
  };

  const remove = async (id: number) => {
    if (!confirm('Delete this customer?')) return;
    try {
      await api.delete(`/customers/${id}`);
      load();
    } catch (e: any) {
      alert(e.message || 'Failed to delete customer');
    }
  };

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle={`${rows.length} registered customers`}
        actions={<button onClick={() => { setEditing(empty); setOpen(true); }} className="btn-primary"><Plus className="w-4 h-4" />New Customer</button>}
      />

      <div className="card mb-4 p-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input className="input pl-9" placeholder="Search by name, email or city…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Email</th>
              <th>Phone</th>
              <th>City</th>
              <th>Orders</th>
              <th>Total Spent</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.customer_id}>
                <td className="font-medium text-slate-900">{c.full_name}</td>
                <td className="text-slate-500">{c.email}</td>
                <td className="text-slate-500">{c.phone}</td>
                <td>{c.city}</td>
                <td>{c.orders_count}</td>
                <td className="font-semibold text-emerald-600">{Number(c.total_spent).toFixed(2)} JOD</td>
                <td className="text-right">
                  <button onClick={() => { setEditing({ ...c }); setOpen(true); }} className="btn-ghost p-1.5"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => remove(c.customer_id)} className="btn-ghost p-1.5 text-rose-600"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={7} className="text-center py-8 text-slate-500">No customers</td></tr>}
          </tbody>
        </table>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing.customer_id ? 'Edit Customer' : 'Add Customer'}
        footer={
          <>
            <button onClick={() => setOpen(false)} className="btn-ghost">Cancel</button>
            <button onClick={save} className="btn-primary">Save</button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="label">Full Name</label>
            <input className="input" value={editing.full_name} onChange={e => setEditing({ ...editing, full_name: e.target.value })} />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input" value={editing.email ?? ''} onChange={e => setEditing({ ...editing, email: e.target.value })} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={editing.phone ?? ''} onChange={e => setEditing({ ...editing, phone: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="label">Address</label>
            <input className="input" value={editing.address ?? ''} onChange={e => setEditing({ ...editing, address: e.target.value })} />
          </div>
          <div>
            <label className="label">City</label>
            <input className="input" value={editing.city ?? ''} onChange={e => setEditing({ ...editing, city: e.target.value })} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
