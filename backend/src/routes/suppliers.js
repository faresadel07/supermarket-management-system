const router = require('express').Router();
const db = require('../db');

router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM suppliers ORDER BY name');
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, contact_name, phone, email, address } = req.body;
    const [r] = await db.query(
      'INSERT INTO suppliers (name, contact_name, phone, email, address) VALUES (?,?,?,?,?)',
      [name, contact_name || null, phone || null, email || null, address || null]
    );
    res.status(201).json({ supplier_id: r.insertId });
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { name, contact_name, phone, email, address } = req.body;
    await db.query(
      'UPDATE suppliers SET name=?, contact_name=?, phone=?, email=?, address=? WHERE supplier_id=?',
      [name, contact_name, phone, email, address, req.params.id]
    );
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('DELETE FROM suppliers WHERE supplier_id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
