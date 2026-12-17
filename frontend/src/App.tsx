import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Orders from './pages/Orders';
import NewOrder from './pages/NewOrder';
import OrderDetails from './pages/OrderDetails';
import Inventory from './pages/Inventory';
import Warehouses from './pages/Warehouses';
import Reports from './pages/Reports';
import DbStudio from './pages/DbStudio';

export default function App() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 max-w-[1400px] mx-auto">
          <Routes>
            <Route path="/"                element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard"       element={<Dashboard />} />
            <Route path="/products"        element={<Products />} />
            <Route path="/customers"       element={<Customers />} />
            <Route path="/orders"          element={<Orders />} />
            <Route path="/orders/new"      element={<NewOrder />} />
            <Route path="/orders/:id"      element={<OrderDetails />} />
            <Route path="/inventory"       element={<Inventory />} />
            <Route path="/warehouses"      element={<Warehouses />} />
            <Route path="/reports"         element={<Reports />} />
            <Route path="/db-studio"       element={<DbStudio />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
