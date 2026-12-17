const router = require('express').Router();
const db = require('../db');

router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT c.*,
             COUNT(o.order_id)          AS orders_count,
             COALESCE(SUM(o.total_amount),0) AS total_spent
      FROM customers c
      LEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status <> 'cancelled'
      GROUP BY c.customer_id
      ORDER BY c.full_name
    `);
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM customers WHERE customer_id=?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Customer not found' });
    // Also return customer lifetime value via function
    const [[{ ltv }]] = await db.query(
      'SELECT fn_customer_lifetime_value(?) AS ltv', [req.params.id]
    );
    res.json({ ...rows[0], lifetime_value: ltv });
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { full_name, email, phone, address, city } = req.body;
    const [r] = await db.query(
      'INSERT INTO customers (full_name, email, phone, address, city) VALUES (?,?,?,?,?)',
      [full_name, email || null, phone || null, address || null, city || null]
    );
    res.status(201).json({ customer_id: r.insertId });
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { full_name, email, phone, address, city } = req.body;
    await db.query(
      'UPDATE customers SET full_name=?, email=?, phone=?, address=?, city=? WHERE customer_id=?',
      [full_name, email, phone, address, city, req.params.id]
    );
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('DELETE FROM customers WHERE customer_id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (e) {
    if (e.code === 'ER_ROW_IS_REFERENCED_2' || e.errno === 1451) {
      return res.status(409).json({
        error: 'Cannot delete this customer because they have existing orders. Delete or cancel their orders first.'
      });
    }
    next(e);
  }
});

module.exports = router;
