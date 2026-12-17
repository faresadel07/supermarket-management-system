const router = require('express').Router();
const db = require('../db');

const DB = process.env.DB_NAME || 'supermarket_db';

// Overview counts
router.get('/overview', async (_req, res, next) => {
  try {
    const [[counts]] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM information_schema.tables
           WHERE table_schema=? AND table_type='BASE TABLE') AS tables_count,
        (SELECT COUNT(*) FROM information_schema.views
           WHERE table_schema=?) AS views_count,
        (SELECT COUNT(*) FROM information_schema.routines
           WHERE routine_schema=? AND routine_type='PROCEDURE') AS procedures_count,
        (SELECT COUNT(*) FROM information_schema.routines
           WHERE routine_schema=? AND routine_type='FUNCTION') AS functions_count,
        (SELECT COUNT(*) FROM information_schema.triggers
           WHERE trigger_schema=?) AS triggers_count
    `, [DB, DB, DB, DB, DB]);
    res.json(counts);
  } catch (e) { next(e); }
});

// Tables with columns + FKs
router.get('/tables', async (_req, res, next) => {
  try {
    const [tables] = await db.query(`
      SELECT table_name,
             (SELECT COUNT(*) FROM information_schema.columns c
              WHERE c.table_schema=t.table_schema AND c.table_name=t.table_name) AS columns_count,
             table_rows
      FROM information_schema.tables t
      WHERE table_schema=? AND table_type='BASE TABLE'
      ORDER BY table_name
    `, [DB]);

    for (const t of tables) {
      const [cols] = await db.query(`
        SELECT column_name, column_type, is_nullable, column_key, column_default, extra
        FROM information_schema.columns
        WHERE table_schema=? AND table_name=?
        ORDER BY ordinal_position
      `, [DB, t.table_name]);
      t.columns = cols;

      const [fks] = await db.query(`
        SELECT column_name, referenced_table_name, referenced_column_name
        FROM information_schema.key_column_usage
        WHERE table_schema=? AND table_name=? AND referenced_table_name IS NOT NULL
      `, [DB, t.table_name]);
      t.foreign_keys = fks;

      const [[cnt]] = await db.query(`SELECT COUNT(*) AS n FROM \`${t.table_name}\``);
      t.actual_rows = cnt.n;
    }

    res.json(tables);
  } catch (e) { next(e); }
});

// Views with full SQL
router.get('/views', async (_req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT table_name AS name, view_definition AS definition
      FROM information_schema.views
      WHERE table_schema=?
      ORDER BY table_name
    `, [DB]);

    for (const v of rows) {
      const [[cnt]] = await db.query(`SELECT COUNT(*) AS n FROM \`${v.name}\``);
      v.rows_count = cnt.n;
    }
    res.json(rows);
  } catch (e) { next(e); }
});

// Procedures & Functions
router.get('/procedures', async (_req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT routine_name AS name, routine_type AS type, routine_definition AS body,
             created, data_type AS return_type
      FROM information_schema.routines
      WHERE routine_schema=?
      ORDER BY routine_type DESC, routine_name
    `, [DB]);

    for (const p of rows) {
      const [params] = await db.query(`
        SELECT parameter_name, parameter_mode, data_type, dtd_identifier
        FROM information_schema.parameters
        WHERE specific_schema=? AND specific_name=?
        ORDER BY ordinal_position
      `, [DB, p.name]);
      p.parameters = params.filter(x => x.parameter_name);

      // also get full CREATE statement
      const stmt = p.type === 'PROCEDURE' ? `SHOW CREATE PROCEDURE \`${p.name}\`` : `SHOW CREATE FUNCTION \`${p.name}\``;
      const [[full]] = await db.query(stmt);
      p.create_sql = full[p.type === 'PROCEDURE' ? 'Create Procedure' : 'Create Function'];
    }
    res.json(rows);
  } catch (e) { next(e); }
});

// Triggers
router.get('/triggers', async (_req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT trigger_name AS name, event_manipulation AS event,
             event_object_table AS table_name, action_timing AS timing,
             action_statement AS body
      FROM information_schema.triggers
      WHERE trigger_schema=?
      ORDER BY event_object_table, trigger_name
    `, [DB]);
    res.json(rows);
  } catch (e) { next(e); }
});

// Run a custom SELECT query (read-only)
router.post('/query', async (req, res, next) => {
  try {
    const { sql } = req.body || {};
    if (typeof sql !== 'string' || !sql.trim())
      return res.status(400).json({ error: 'SQL required' });

    const trimmed = sql.trim().replace(/;+\s*$/, '');
    const first = trimmed.split(/\s+/)[0].toUpperCase();
    const allowed = ['SELECT', 'SHOW', 'DESCRIBE', 'DESC', 'EXPLAIN', 'CALL'];
    if (!allowed.includes(first))
      return res.status(400).json({ error: `Only ${allowed.join(', ')} statements are allowed in DB Studio` });
    if (/;\s*\S/.test(trimmed))
      return res.status(400).json({ error: 'Multiple statements are not allowed' });

    const t0 = Date.now();
    const [rows, fields] = await db.query(trimmed);
    const durationMs = Date.now() - t0;

    // CALL returns nested arrays — normalize
    const data = first === 'CALL' && Array.isArray(rows[0]) ? rows[0] : rows;
    const cols = fields ? fields.map(f => f.name) : (data.length ? Object.keys(data[0]) : []);

    res.json({ columns: cols, rows: data, duration_ms: durationMs, row_count: data.length });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = router;
