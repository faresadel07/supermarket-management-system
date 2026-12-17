import { LucideIcon } from 'lucide-react';

export default function StatCard({
  title, value, icon: Icon, color = 'brand', hint,
}: {
  title: string; value: string | number; icon: LucideIcon;
  color?: 'brand' | 'emerald' | 'amber' | 'rose' | 'violet';
  hint?: string;
}) {
  const colors: Record<string, string> = {
    brand:   'bg-brand-50 text-brand-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber:   'bg-amber-50 text-amber-600',
    rose:    'bg-rose-50 text-rose-600',
    violet:  'bg-violet-50 text-violet-600',
  };
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">{title}</div>
          <div className="text-2xl font-bold text-slate-900 mt-2">{value}</div>
          {hint && <div className="text-xs text-slate-500 mt-1">{hint}</div>}
        </div>
        <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
