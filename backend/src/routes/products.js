const router = require('express').Router();
const db = require('../db');

// List all products (joined with category name + total stock)
router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, c.name AS category_name,
             COALESCE(SUM(i.quantity),0) AS total_stock
      FROM products p
      LEFT JOIN categories c ON c.category_id = p.category_id
      LEFT JOIN inventory  i ON i.product_id  = p.product_id
      GROUP BY p.product_id
      ORDER BY p.name
    `);
    res.json(rows);
  } catch (e) { next(e); }
});

// Availability view
router.get('/availability', async (_req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM v_product_availability ORDER BY product_name');
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM products WHERE product_id=?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Product not found' });
    res.json(rows[0]);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, description, category_id, supplier_id, unit_price, unit, barcode } = req.body;
    const [r] = await db.query(
      `INSERT INTO products (name, description, category_id, supplier_id, unit_price, unit, barcode)
       VALUES (?,?,?,?,?,?,?)`,
      [name, description || null, category_id, supplier_id || null, unit_price, unit || 'piece', barcode || null]
    );
    res.status(201).json({ product_id: r.insertId });
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { name, description, category_id, supplier_id, unit_price, unit, barcode, is_active } = req.body;
    await db.query(
      `UPDATE products SET name=?, description=?, category_id=?, supplier_id=?,
                           unit_price=?, unit=?, barcode=?, is_active=?
       WHERE product_id=?`,
      [name, description, category_id, supplier_id, unit_price, unit, barcode, is_active ?? 1, req.params.id]
    );
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('DELETE FROM products WHERE product_id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
