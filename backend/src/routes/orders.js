const router = require('express').Router();
const db = require('../db');

// List orders
router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT o.*,
             c.full_name AS customer_name,
             w.name      AS warehouse_name,
             COUNT(oi.order_item_id) AS items_count
      FROM orders o
      JOIN customers   c ON c.customer_id  = o.customer_id
      JOIN warehouses  w ON w.warehouse_id = o.warehouse_id
      LEFT JOIN order_items oi ON oi.order_id = o.order_id
      GROUP BY o.order_id
      ORDER BY o.order_date DESC
    `);
    res.json(rows);
  } catch (e) { next(e); }
});

// Order details with items
router.get('/:id', async (req, res, next) => {
  try {
    const [[order]] = await db.query(`
      SELECT o.*, c.full_name AS customer_name, c.email, c.phone,
             w.name AS warehouse_name
      FROM orders o
      JOIN customers  c ON c.customer_id  = o.customer_id
      JOIN warehouses w ON w.warehouse_id = o.warehouse_id
      WHERE o.order_id=?`,
      [req.params.id]
    );
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const [items] = await db.query(`
      SELECT oi.*, p.name AS product_name, p.unit
      FROM order_items oi
      JOIN products p ON p.product_id = oi.product_id
      WHERE oi.order_id = ?`,
      [req.params.id]
    );
    res.json({ ...order, items });
  } catch (e) { next(e); }
});

// Place a new order — calls stored procedure (transaction-safe)
router.post('/', async (req, res, next) => {
  try {
    const { customer_id, warehouse_id, channel = 'online', items } = req.body;
    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ error: 'items must be a non-empty array' });
    }

    const conn = await db.getConnection();
    try {
      await conn.query('SET @new_order_id = 0');
      await conn.query(
        'CALL sp_place_order(?, ?, ?, ?, @new_order_id)',
        [customer_id, warehouse_id, channel, JSON.stringify(items)]
      );
      const [[{ order_id }]] = await conn.query('SELECT @new_order_id AS order_id');
      res.status(201).json({ order_id });
    } finally { conn.release(); }
  } catch (e) { next(e); }
});

// Update order status
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['pending','paid','shipped','delivered','cancelled'];
    if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status' });

    if (status === 'cancelled') {
      await db.query('CALL sp_cancel_order(?)', [req.params.id]);
    } else {
      await db.query('UPDATE orders SET status=? WHERE order_id=?', [status, req.params.id]);
    }
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('DELETE FROM orders WHERE order_id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
