-- =====================================================================
-- DEMO QUERIES — اسعتملهن عرضاً أمام الدكتورة في phpMyAdmin
-- =====================================================================
USE supermarket_db;

-- ---------------------------------------------------------------------
-- 1) اعرض كل الجداول
-- ---------------------------------------------------------------------
SHOW TABLES;


-- ---------------------------------------------------------------------
-- 2) اعرض هيكل جدول products مع الـ Foreign Keys
-- ---------------------------------------------------------------------
DESCRIBE products;

SELECT * FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'supermarket_db' AND REFERENCED_TABLE_NAME IS NOT NULL;


-- ---------------------------------------------------------------------
-- 3) استعلام JOIN على 4 جداول (بيبيّن قوة التصميم)
-- ---------------------------------------------------------------------
SELECT
  o.order_id,
  c.full_name        AS customer,
  w.name             AS warehouse,
  p.name             AS product,
  oi.quantity,
  oi.subtotal,
  o.status
FROM orders o
JOIN customers    c ON c.customer_id  = o.customer_id
JOIN warehouses   w ON w.warehouse_id = o.warehouse_id
JOIN order_items oi ON oi.order_id    = o.order_id
JOIN products     p ON p.product_id   = oi.product_id
ORDER BY o.order_date DESC
LIMIT 10;


-- ---------------------------------------------------------------------
-- 4) استعلام الـ Views
-- ---------------------------------------------------------------------
SELECT * FROM v_top_customers ORDER BY total_spent DESC;

SELECT * FROM v_product_availability WHERE stock_status <> 'ok';

SELECT * FROM v_daily_sales;

SELECT * FROM v_low_stock_alerts;


-- ---------------------------------------------------------------------
-- 5) استدعاء الـ Stored Procedures
-- ---------------------------------------------------------------------

-- أ) تقرير مبيعات شهر معيّن
CALL sp_monthly_sales_report(2026, 4);

-- ب) إعادة تخزين منتج (أضف 50 قطعة من المنتج #1 للمستودع #1)
CALL sp_restock_product(1, 1, 50);
-- تحقق من النتيجة:
SELECT * FROM inventory WHERE product_id = 1;

-- ج) استدعاء Function (قيمة العميل الإجمالية)
SELECT
  customer_id,
  full_name,
  fn_customer_lifetime_value(customer_id) AS lifetime_value
FROM customers
ORDER BY lifetime_value DESC;


-- ---------------------------------------------------------------------
-- 6) اختبار الـ Trigger (قبل/بعد)
-- ---------------------------------------------------------------------

-- قبل:
SELECT quantity FROM inventory WHERE product_id = 5 AND warehouse_id = 1;

-- نضيف بند لطلب موجود (مثلاً order_id = 1)
INSERT INTO order_items (order_id, product_id, quantity, unit_price)
VALUES (1, 5, 3, 1.80);

-- بعد (الكمية نقصت 3 بسبب الـ Trigger):
SELECT quantity FROM inventory WHERE product_id = 5 AND warehouse_id = 1;

-- وكمان مجموع الطلب تحدّث تلقائياً:
SELECT order_id, total_amount FROM orders WHERE order_id = 1;


-- ---------------------------------------------------------------------
-- 7) استعلام GROUP BY + HAVING (متقدم)
-- ---------------------------------------------------------------------
SELECT
  c.name                   AS category,
  COUNT(p.product_id)      AS products_count,
  AVG(p.unit_price)        AS avg_price,
  SUM(i.quantity)          AS total_stock
FROM categories c
LEFT JOIN products p  ON p.category_id = c.category_id
LEFT JOIN inventory i ON i.product_id  = p.product_id
GROUP BY c.category_id, c.name
HAVING products_count > 0
ORDER BY total_stock DESC;


-- ---------------------------------------------------------------------
-- 8) Subquery + استعلام متقدم (العملاء اللي ما طلبوا أكتر من المتوسط)
-- ---------------------------------------------------------------------
SELECT full_name, email,
  (SELECT COUNT(*) FROM orders WHERE customer_id = c.customer_id) AS orders_count
FROM customers c
WHERE (SELECT COUNT(*) FROM orders WHERE customer_id = c.customer_id) >
      (SELECT AVG(cnt) FROM (
         SELECT COUNT(*) AS cnt FROM orders GROUP BY customer_id
      ) AS sub);
