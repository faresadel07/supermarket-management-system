const router = require('express').Router();
const db = require('../db');

// Full inventory listing
router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT i.inventory_id, i.quantity, i.reorder_level, i.last_updated,
             p.product_id, p.name AS product_name, p.unit,
             w.warehouse_id, w.name AS warehouse_name
      FROM inventory i
      JOIN products   p ON p.product_id   = i.product_id
      JOIN warehouses w ON w.warehouse_id = i.warehouse_id
      ORDER BY p.name, w.name
    `);
    res.json(rows);
  } catch (e) { next(e); }
});

// Low stock alerts (using the VIEW)
router.get('/low-stock', async (_req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM v_low_stock_alerts');
    res.json(rows);
  } catch (e) { next(e); }
});

// Restock via stored procedure
router.post('/restock', async (req, res, next) => {
  try {
    const { product_id, warehouse_id, quantity } = req.body;
    await db.query('CALL sp_restock_product(?,?,?)', [product_id, warehouse_id, quantity]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { quantity, reorder_level } = req.body;
    await db.query(
      'UPDATE inventory SET quantity=?, reorder_level=? WHERE inventory_id=?',
      [quantity, reorder_level, req.params.id]
    );
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
