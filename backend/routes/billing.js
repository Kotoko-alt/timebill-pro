const router = require('express').Router();
const db = require('../config/db');

router.get('/rates', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM billing_rates');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.put('/rates/:id', async (req, res) => {
  const { amount } = req.body;
  try {
    await db.query('UPDATE billing_rates SET amount = ? WHERE id = ?', [amount, req.params.id]);
    res.json({ message: 'Rate updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;