const router = require('express').Router();
const db = require('../config/db');

router.post('/start', async (req, res) => {
  const { terminal_id, package_id, open_time } = req.body;
  try {
    if (open_time) {
      await db.query('UPDATE terminals SET status = ? WHERE id = ?', ['occupied', terminal_id]);
      const [result] = await db.query(
        'INSERT INTO sessions (terminal_id, started_at) VALUES (?, NOW())',
        [terminal_id]
      );
      return res.json({ message: 'Open time session started', session_id: result.insertId });
    }

    const [pkgRows] = await db.query('SELECT * FROM packages WHERE id = ?', [package_id]);
    if (pkgRows.length === 0) return res.status(400).json({ message: 'Invalid package' });
    const pkg = pkgRows[0];

    await db.query('UPDATE terminals SET status = ? WHERE id = ?', ['occupied', terminal_id]);
    const [result] = await db.query(
      'INSERT INTO sessions (terminal_id, started_at, package_id, package_minutes, package_price) VALUES (?, NOW(), ?, ?, ?)',
      [terminal_id, pkg.id, pkg.duration_minutes, pkg.price]
    );
    res.json({ message: 'Session started', session_id: result.insertId, package: pkg });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.post('/extend', async (req, res) => {
  const { session_id, add_minutes, add_price } = req.body;
  try {
    await db.query(
      'UPDATE sessions SET package_minutes = package_minutes + ?, package_price = package_price + ? WHERE id = ?',
      [add_minutes, add_price, session_id]
    );
    res.json({ message: 'Session extended', add_minutes, add_price });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.post('/end', async (req, res) => {
  const { session_id, terminal_id, open_time } = req.body;
  try {
    await db.query(
      'UPDATE sessions SET ended_at = NOW(), total_minutes = TIMESTAMPDIFF(MINUTE, started_at, NOW()) WHERE id = ?',
      [session_id]
    );

    const [sessionRows] = await db.query('SELECT * FROM sessions WHERE id = ?', [session_id]);
    const session = sessionRows[0];
    const totalMinutes = session.total_minutes || 1;

    let amount;
    if (open_time) {
      const startedAt = new Date(session.started_at);
      const endedAt = new Date(session.ended_at);
      const totalSeconds = (endedAt - startedAt) / 1000;
      amount = ((totalSeconds / 3600) * 15).toFixed(2);
    } else {
      amount = session.package_price;
    }

    await db.query('INSERT INTO transactions (session_id, amount) VALUES (?, ?)', [session_id, amount]);
    await db.query('UPDATE terminals SET status = ? WHERE id = ?', ['available', terminal_id]);

    res.json({ message: 'Session ended', total_minutes: totalMinutes, amount });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/active', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.id as session_id, s.started_at, s.package_minutes, s.package_price,
             t.id as terminal_id, t.name
      FROM sessions s
      JOIN terminals t ON s.terminal_id = t.id
      WHERE s.ended_at IS NULL
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/packages', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM packages ORDER BY duration_minutes ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;