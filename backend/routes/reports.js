const router = require('express').Router();
const db = require('../config/db');

router.get('/summary', async (req, res) => {
  try {
    const [active] = await db.query(
      'SELECT COUNT(*) as count FROM terminals WHERE status = ?', ['occupied']
    );
    const [earnings] = await db.query(
      `SELECT COALESCE(SUM(amount), 0) as total 
       FROM transactions 
       WHERE DATE(created_at) = CURDATE()`
    );
    res.json({
      active_terminals: active[0].count,
      today_earnings: parseFloat(earnings[0].total).toFixed(2)
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/daily', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT t.name as terminal, s.started_at, s.ended_at, 
             s.total_minutes, tr.amount, tr.created_at
      FROM transactions tr
      JOIN sessions s ON tr.session_id = s.id
      JOIN terminals t ON s.terminal_id = t.id
      WHERE DATE(tr.created_at) = CURDATE()
      ORDER BY tr.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/periodic', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as total_sessions,
        SUM(amount) as total_earnings
      FROM transactions
      GROUP BY DATE(created_at)
      ORDER BY date DESC
      LIMIT 30
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;