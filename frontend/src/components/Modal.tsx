import { ReactNode } from 'react';
import { X } from 'lucide-react';

export default function Modal({
  open, onClose, title, children, footer,
}: {
  open: boolean; onClose: () => void;
  title: string; children: ReactNode; footer?: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h3 className="font-semibold text-slate-900">{title}</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
        {footer && <div className="px-5 py-4 bg-slate-50 border-t rounded-b-xl flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}
