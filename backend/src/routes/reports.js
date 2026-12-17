const router = require('express').Router();
const db = require('../db');

// Dashboard KPIs
router.get('/dashboard', async (_req, res, next) => {
  try {
    const [[kpis]] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM products  WHERE is_active=1) AS total_products,
        (SELECT COUNT(*) FROM customers)                    AS total_customers,
        (SELECT COUNT(*) FROM orders WHERE status<>'cancelled') AS total_orders,
        (SELECT COALESCE(SUM(total_amount),0) FROM orders WHERE status<>'cancelled') AS total_revenue,
        (SELECT COUNT(*) FROM v_low_stock_alerts)           AS low_stock_count
    `);

    const [dailySales]     = await db.query('SELECT * FROM v_daily_sales ORDER BY sale_date DESC LIMIT 14');
    const [topCustomers]   = await db.query('SELECT * FROM v_top_customers ORDER BY total_spent DESC LIMIT 5');
    const [salesByCategory] = await db.query('SELECT * FROM v_sales_by_category ORDER BY month DESC, revenue DESC LIMIT 10');

    res.json({ kpis, dailySales, topCustomers, salesByCategory });
  } catch (e) { next(e); }
});

router.get('/daily-sales', async (_req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM v_daily_sales ORDER BY sale_date DESC');
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/top-customers', async (_req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM v_top_customers ORDER BY total_spent DESC LIMIT 20');
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/sales-by-category', async (_req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM v_sales_by_category ORDER BY month DESC, revenue DESC');
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/monthly/:year/:month', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'CALL sp_monthly_sales_report(?, ?)',
      [req.params.year, req.params.month]
    );
    res.json(rows[0]);
  } catch (e) { next(e); }
});

module.exports = router;
