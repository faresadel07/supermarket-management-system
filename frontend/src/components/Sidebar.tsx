import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Package, Users, ShoppingCart,
  Warehouse, Boxes, BarChart3, Store, Database
} from 'lucide-react';

const links = [
  { to: '/dashboard',  label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/products',   label: 'Products',   icon: Package },
  { to: '/inventory',  label: 'Inventory',  icon: Boxes },
  { to: '/warehouses', label: 'Warehouses', icon: Warehouse },
  { to: '/customers',  label: 'Customers',  icon: Users },
  { to: '/orders',     label: 'Orders',     icon: ShoppingCart },
  { to: '/reports',    label: 'Reports',    icon: BarChart3 },
  { to: '/db-studio',  label: 'DB Studio',  icon: Database },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col shrink-0">
      <div className="px-6 py-5 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-brand-600 flex items-center justify-center">
          <Store className="w-5 h-5" />
        </div>
        <div>
          <div className="font-bold text-sm">SuperMarket MS</div>
          <div className="text-xs text-slate-400">Management System</div>
        </div>
      </div>

      <nav className="p-3 space-y-1 flex-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                isActive ? 'bg-brand-600 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 text-xs text-slate-400">
        <div>Advanced Database Systems</div>
        <div className="mt-1">© 2025–2026</div>
      </div>
    </aside>
  );
}
