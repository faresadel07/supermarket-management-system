export interface Product {
  product_id: number;
  name: string;
  description?: string;
  category_id: number;
  category_name?: string;
  supplier_id?: number;
  unit_price: number;
  unit: string;
  barcode?: string;
  is_active: number;
  total_stock?: number;
}

export interface Category { category_id: number; name: string; description?: string; }
export interface Supplier { supplier_id: number; name: string; contact_name?: string; phone?: string; email?: string; address?: string; }

export interface Warehouse {
  warehouse_id: number;
  name: string;
  location: string;
  manager_name?: string;
  phone?: string;
  products_count?: number;
  total_items?: number;
}

export interface InventoryRow {
  inventory_id: number;
  product_id: number;
  product_name: string;
  unit: string;
  warehouse_id: number;
  warehouse_name: string;
  quantity: number;
  reorder_level: number;
  last_updated: string;
}

export interface Customer {
  customer_id: number;
  full_name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  orders_count?: number;
  total_spent?: number;
}

export interface Order {
  order_id: number;
  customer_id: number;
  customer_name?: string;
  warehouse_id: number;
  warehouse_name?: string;
  order_date: string;
  status: 'pending'|'paid'|'shipped'|'delivered'|'cancelled';
  channel: 'online'|'in_store';
  total_amount: number;
  items_count?: number;
  items?: OrderItem[];
}

export interface OrderItem {
  order_item_id: number;
  order_id: number;
  product_id: number;
  product_name?: string;
  quantity: number;
  unit: string;
  unit_price: number;
  subtotal: number;
}

export interface DashboardData {
  kpis: {
    total_products: number;
    total_customers: number;
    total_orders: number;
    total_revenue: number;
    low_stock_count: number;
  };
  dailySales: { sale_date: string; orders_count: number; revenue: number; avg_order_value: number }[];
  topCustomers: { customer_id: number; full_name: string; email: string; total_orders: number; total_spent: number }[];
  salesByCategory: { category: string; month: string; revenue: number; units_sold: number }[];
}
