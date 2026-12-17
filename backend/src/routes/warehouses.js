const router = require('express').Router();
const db = require('../db');

router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT w.*,
             COUNT(DISTINCT i.product_id) AS products_count,
             COALESCE(SUM(i.quantity),0)  AS total_items
      FROM warehouses w
      LEFT JOIN inventory i ON i.warehouse_id = w.warehouse_id
      GROUP BY w.warehouse_id
      ORDER BY w.name
    `);
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, location, manager_name, phone } = req.body;
    const [r] = await db.query(
      'INSERT INTO warehouses (name, location, manager_name, phone) VALUES (?,?,?,?)',
      [name, location, manager_name || null, phone || null]
    );
    res.status(201).json({ warehouse_id: r.insertId });
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { name, location, manager_name, phone } = req.body;
    await db.query(
      'UPDATE warehouses SET name=?, location=?, manager_name=?, phone=? WHERE warehouse_id=?',
      [name, location, manager_name, phone, req.params.id]
    );
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('DELETE FROM warehouses WHERE warehouse_id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
