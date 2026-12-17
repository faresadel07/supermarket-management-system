-- =====================================================================
-- VIEWS — Used for reports & the dashboard
-- =====================================================================
USE supermarket_db;

-- 1) Product availability across all warehouses
DROP VIEW IF EXISTS v_product_availability;
CREATE VIEW v_product_availability AS
SELECT
  p.product_id,
  p.name               AS product_name,
  c.name               AS category,
  p.unit_price,
  COALESCE(SUM(i.quantity), 0)       AS total_stock,
  COUNT(DISTINCT i.warehouse_id)     AS warehouses_count,
  CASE
    WHEN COALESCE(SUM(i.quantity),0) = 0 THEN 'out_of_stock'
    WHEN COALESCE(SUM(i.quantity),0) < 20 THEN 'low'
    ELSE 'ok'
  END AS stock_status
FROM products p
LEFT JOIN categories c  ON c.category_id = p.category_id
LEFT JOIN inventory  i  ON i.product_id  = p.product_id
WHERE p.is_active = TRUE
GROUP BY p.product_id, p.name, c.name, p.unit_price;

-- 2) Daily sales summary
DROP VIEW IF EXISTS v_daily_sales;
CREATE VIEW v_daily_sales AS
SELECT
  DATE(o.order_date)             AS sale_date,
  COUNT(DISTINCT o.order_id)     AS orders_count,
  SUM(o.total_amount)            AS revenue,
  AVG(o.total_amount)            AS avg_order_value
FROM orders o
WHERE o.status <> 'cancelled'
GROUP BY DATE(o.order_date);

-- 3) Top customers (by total spent)
DROP VIEW IF EXISTS v_top_customers;
CREATE VIEW v_top_customers AS
SELECT
  c.customer_id,
  c.full_name,
  c.email,
  COUNT(o.order_id)           AS total_orders,
  COALESCE(SUM(o.total_amount),0) AS total_spent
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.customer_id AND o.status <> 'cancelled'
GROUP BY c.customer_id, c.full_name, c.email;

-- 4) Low stock alerts
DROP VIEW IF EXISTS v_low_stock_alerts;
CREATE VIEW v_low_stock_alerts AS
SELECT
  p.product_id,
  p.name       AS product_name,
  w.name       AS warehouse_name,
  i.quantity,
  i.reorder_level,
  (i.reorder_level - i.quantity) AS shortage
FROM inventory i
JOIN products   p ON p.product_id   = i.product_id
JOIN warehouses w ON w.warehouse_id = i.warehouse_id
WHERE i.quantity <= i.reorder_level
ORDER BY shortage DESC;

-- 5) Monthly sales per category
DROP VIEW IF EXISTS v_sales_by_category;
CREATE VIEW v_sales_by_category AS
SELECT
  c.name                               AS category,
  DATE_FORMAT(o.order_date, '%Y-%m')   AS month,
  SUM(oi.subtotal)                     AS revenue,
  SUM(oi.quantity)                     AS units_sold
FROM order_items oi
JOIN orders     o ON o.order_id     = oi.order_id
JOIN products   p ON p.product_id   = oi.product_id
JOIN categories c ON c.category_id  = p.category_id
WHERE o.status <> 'cancelled'
GROUP BY c.name, DATE_FORMAT(o.order_date, '%Y-%m');
