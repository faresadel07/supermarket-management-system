import { useEffect, useState } from 'react';
import {
  Database, Table2, Eye, Settings2, Zap, Play, Key, Link2, ChevronDown, ChevronRight,
} from 'lucide-react';
import { api } from '../lib/api';
import PageHeader from '../components/PageHeader';

type Tab = 'tables' | 'views' | 'procedures' | 'triggers' | 'query';

const sampleQueries: { label: string; sql: string }[] = [
  { label: 'All products with categories', sql: "SELECT p.product_id, p.name, c.name AS category, p.unit_price\nFROM products p JOIN categories c ON c.category_id = p.category_id\nORDER BY p.name" },
  { label: 'Top customers (from view)',    sql: 'SELECT * FROM v_top_customers ORDER BY total_spent DESC' },
  { label: 'Low stock alerts (from view)',  sql: 'SELECT * FROM v_low_stock_alerts' },
  { label: 'Call monthly report procedure', sql: 'CALL sp_monthly_sales_report(2026, 4)' },
  { label: 'Customer lifetime value (function)', sql: 'SELECT customer_id, full_name, fn_customer_lifetime_value(customer_id) AS ltv\nFROM customers ORDER BY ltv DESC' },
  { label: 'Show all tables',               sql: 'SHOW TABLES' },
  { label: 'Describe products table',       sql: 'DESCRIBE products' },
];

export default function DbStudio() {
  const [tab, setTab] = useState<Tab>('tables');
  const [overview, setOverview] = useState<any>(null);

  useEffect(() => { api.get('/dbstudio/overview').then(setOverview); }, []);

  return (
    <div>
      <PageHeader
        title="Database Studio"
        subtitle="A built-in browser for schema, views, procedures, triggers — like phpMyAdmin, but inside your app"
      />

      {overview && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
          <StatPill label="Tables"     value={overview.tables_count}     icon={Table2}     color="brand" />
          <StatPill label="Views"      value={overview.views_count}      icon={Eye}        color="violet" />
          <StatPill label="Procedures" value={overview.procedures_count} icon={Settings2}  color="emerald" />
          <StatPill label="Functions"  value={overview.functions_count}  icon={Settings2}  color="amber" />
          <StatPill label="Triggers"   value={overview.triggers_count}   icon={Zap}        color="rose" />
        </div>
      )}

      <div className="card">
        <div className="flex border-b">
          <TabBtn active={tab==='tables'}     onClick={()=>setTab('tables')}     icon={Table2}>Tables</TabBtn>
          <TabBtn active={tab==='views'}      onClick={()=>setTab('views')}      icon={Eye}>Views</TabBtn>
          <TabBtn active={tab==='procedures'} onClick={()=>setTab('procedures')} icon={Settings2}>Procedures & Functions</TabBtn>
          <TabBtn active={tab==='triggers'}   onClick={()=>setTab('triggers')}   icon={Zap}>Triggers</TabBtn>
          <TabBtn active={tab==='query'}      onClick={()=>setTab('query')}      icon={Play}>SQL Query</TabBtn>
        </div>

        <div className="p-5">
          {tab === 'tables'     && <TablesTab />}
          {tab === 'views'      && <ViewsTab />}
          {tab === 'procedures' && <ProceduresTab />}
          {tab === 'triggers'   && <TriggersTab />}
          {tab === 'query'      && <QueryTab />}
        </div>
      </div>
    </div>
  );
}

function StatPill({ label, value, icon: Icon, color }: any) {
  const c: Record<string,string> = {
    brand:'bg-brand-50 text-brand-700', violet:'bg-violet-50 text-violet-700',
    emerald:'bg-emerald-50 text-emerald-700', amber:'bg-amber-50 text-amber-700',
    rose:'bg-rose-50 text-rose-700',
  };
  return (
    <div className="card p-4 flex items-center gap-3">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${c[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-xs text-slate-500">{label}</div>
        <div className="text-xl font-bold text-slate-900">{value}</div>
      </div>
    </div>
  );
}

function TabBtn({ active, onClick, icon: Icon, children }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-5 py-3 text-sm font-medium transition border-b-2 ${
        active ? 'border-brand-600 text-brand-700 bg-brand-50/30' : 'border-transparent text-slate-600 hover:text-slate-900'
      }`}
    >
      <Icon className="w-4 h-4" />{children}
    </button>
  );
}

/* ---------------- TABLES ---------------- */
function TablesTab() {
  const [tables, setTables] = useState<any[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { api.get<any[]>('/dbstudio/tables').then(setTables); }, []);

  return (
    <div className="space-y-2">
      {tables.map(t => (
        <div key={t.table_name} className="border border-slate-200 rounded-lg overflow-hidden">
          <button
            onClick={() => setOpen(open === t.table_name ? null : t.table_name)}
            className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-slate-100 transition"
          >
            <div className="flex items-center gap-3">
              {open === t.table_name ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              <Table2 className="w-4 h-4 text-brand-600" />
              <span className="font-semibold text-slate-900">{t.table_name}</span>
              <span className="text-xs text-slate-500">{t.columns_count} columns · {t.actual_rows} rows</span>
            </div>
          </button>
          {open === t.table_name && (
            <div className="p-4 bg-white">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase text-slate-500">
                    <th className="py-2 px-2">Column</th>
                    <th className="py-2 px-2">Type</th>
                    <th className="py-2 px-2">Nullable</th>
                    <th className="py-2 px-2">Key</th>
                    <th className="py-2 px-2">Default</th>
                    <th className="py-2 px-2">Extra</th>
                  </tr>
                </thead>
                <tbody>
                  {t.columns.map((c: any) => (
                    <tr key={c.column_name} className="border-t">
                      <td className="py-2 px-2 font-medium">{c.column_name}</td>
                      <td className="py-2 px-2 text-slate-600 font-mono text-xs">{c.column_type}</td>
                      <td className="py-2 px-2">{c.is_nullable}</td>
                      <td className="py-2 px-2">
                        {c.column_key === 'PRI' && <span className="badge bg-amber-100 text-amber-700"><Key className="w-3 h-3 mr-1" />PK</span>}
                        {c.column_key === 'MUL' && <span className="badge bg-blue-100 text-blue-700"><Link2 className="w-3 h-3 mr-1" />FK</span>}
                        {c.column_key === 'UNI' && <span className="badge bg-violet-100 text-violet-700">UNIQUE</span>}
                      </td>
                      <td className="py-2 px-2 text-slate-500 text-xs">{c.column_default ?? '—'}</td>
                      <td className="py-2 px-2 text-slate-500 text-xs">{c.extra}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {t.foreign_keys.length > 0 && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <div className="text-xs font-semibold text-blue-900 mb-2 flex items-center gap-1">
                    <Link2 className="w-3 h-3" />Foreign Keys
                  </div>
                  <ul className="text-xs space-y-1">
                    {t.foreign_keys.map((fk: any, i: number) => (
                      <li key={i} className="font-mono text-blue-800">
                        {fk.column_name} → {fk.referenced_table_name}.{fk.referenced_column_name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ---------------- VIEWS ---------------- */
function ViewsTab() {
  const [views, setViews] = useState<any[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { api.get<any[]>('/dbstudio/views').then(setViews); }, []);

  return (
    <div className="space-y-2">
      {views.map(v => (
        <div key={v.name} className="border border-slate-200 rounded-lg overflow-hidden">
          <button
            onClick={() => setOpen(open === v.name ? null : v.name)}
            className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-slate-100"
          >
            <div className="flex items-center gap-3">
              {open === v.name ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              <Eye className="w-4 h-4 text-violet-600" />
              <span className="font-semibold">{v.name}</span>
              <span className="text-xs text-slate-500">{v.rows_count} rows</span>
            </div>
          </button>
          {open === v.name && (
            <div className="p-4">
              <div className="text-xs uppercase text-slate-500 font-semibold mb-2">Definition</div>
              <pre className="bg-slate-900 text-slate-100 p-3 rounded-lg text-xs overflow-x-auto font-mono">
{v.definition}
              </pre>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ---------------- PROCEDURES ---------------- */
function ProceduresTab() {
  const [rows, setRows] = useState<any[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { api.get<any[]>('/dbstudio/procedures').then(setRows); }, []);

  return (
    <div className="space-y-2">
      {rows.map(p => (
        <div key={p.name} className="border border-slate-200 rounded-lg overflow-hidden">
          <button
            onClick={() => setOpen(open === p.name ? null : p.name)}
            className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-slate-100"
          >
            <div className="flex items-center gap-3">
              {open === p.name ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              <Settings2 className="w-4 h-4 text-emerald-600" />
              <span className="font-semibold">{p.name}</span>
              <span className={`badge ${p.type==='PROCEDURE' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                {p.type}
              </span>
              {p.return_type && <span className="text-xs text-slate-500">returns {p.return_type}</span>}
            </div>
          </button>
          {open === p.name && (
            <div className="p-4 space-y-3">
              {p.parameters.length > 0 && (
                <div>
                  <div className="text-xs uppercase text-slate-500 font-semibold mb-2">Parameters</div>
                  <div className="flex flex-wrap gap-2">
                    {p.parameters.map((pr: any, i: number) => (
                      <span key={i} className="px-2 py-1 bg-slate-100 rounded text-xs font-mono">
                        {pr.parameter_mode} {pr.parameter_name}: {pr.dtd_identifier}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <div className="text-xs uppercase text-slate-500 font-semibold mb-2">Full Definition</div>
                <pre className="bg-slate-900 text-slate-100 p-3 rounded-lg text-xs overflow-x-auto font-mono">
{p.create_sql}
                </pre>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ---------------- TRIGGERS ---------------- */
function TriggersTab() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => { api.get<any[]>('/dbstudio/triggers').then(setRows); }, []);

  return (
    <div className="space-y-3">
      {rows.map(t => (
        <div key={t.name} className="border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-rose-600" />
            <span className="font-semibold text-slate-900">{t.name}</span>
            <span className="badge bg-rose-100 text-rose-700">{t.timing} {t.event}</span>
            <span className="text-xs text-slate-500">on <b>{t.table_name}</b></span>
          </div>
          <pre className="bg-slate-900 text-slate-100 p-3 rounded-lg text-xs overflow-x-auto font-mono">
{t.body}
          </pre>
        </div>
      ))}
    </div>
  );
}

/* ---------------- SQL QUERY ---------------- */
function QueryTab() {
  const [sql, setSql]     = useState('SELECT * FROM v_top_customers ORDER BY total_spent DESC');
  const [result, setResult] = useState<any>(null);
  const [err, setErr]     = useState('');
  const [running, setRunning] = useState(false);

  const run = async () => {
    setErr(''); setRunning(true);
    try {
      const r = await api.post('/dbstudio/query', { sql });
      setResult(r);
    } catch (e: any) {
      setErr(e.message); setResult(null);
    } finally { setRunning(false); }
  };

  return (
    <div>
      <div className="text-xs text-slate-500 mb-2">
        Allowed: <code>SELECT</code>, <code>SHOW</code>, <code>DESCRIBE</code>, <code>EXPLAIN</code>, <code>CALL</code>
      </div>

      <textarea
        className="input font-mono text-sm min-h-[120px]"
        value={sql}
        onChange={e => setSql(e.target.value)}
        placeholder="Write your SQL here…"
      />

      <div className="flex items-center gap-2 mt-3">
        <button onClick={run} disabled={running} className="btn-primary">
          <Play className="w-4 h-4" />{running ? 'Running…' : 'Run Query'}
        </button>
        <span className="text-xs text-slate-500">Try one of these:</span>
        {sampleQueries.map((q, i) => (
          <button key={i} onClick={() => setSql(q.sql)} className="text-xs text-brand-600 hover:underline">
            {q.label}
          </button>
        ))}
      </div>

      {err && <div className="mt-4 p-3 bg-rose-50 text-rose-700 rounded-lg text-sm">{err}</div>}

      {result && (
        <div className="mt-5">
          <div className="text-xs text-slate-500 mb-2">
            <b>{result.row_count}</b> rows · {result.duration_ms} ms
          </div>
          <div className="border rounded-lg overflow-auto max-h-[500px]">
            <table className="table">
              <thead>
                <tr>{result.columns.map((c: string) => <th key={c}>{c}</th>)}</tr>
              </thead>
              <tbody>
                {result.rows.map((row: any, i: number) => (
                  <tr key={i}>
                    {result.columns.map((c: string) => (
                      <td key={c} className="font-mono text-xs whitespace-nowrap">
                        {row[c] === null ? <span className="text-slate-400">NULL</span> : String(row[c])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
