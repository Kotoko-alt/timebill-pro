const db = require('./db');
const bcrypt = require('bcryptjs');

async function seed() {
  const hashedPassword = await bcrypt.hash('admin123', 10);

  await db.query(`
    INSERT IGNORE INTO users (username, password, role) VALUES
    ('admin', '${hashedPassword}', 'admin'),
    ('attendant1', '${hashedPassword}', 'attendant')
  `);

  await db.query(`
    INSERT IGNORE INTO terminals (name, status) VALUES
    ('PC-01', 'available'),
    ('PC-02', 'available'),
    ('PC-03', 'available'),
    ('PC-04', 'available'),
    ('PC-05', 'available')
  `);

  await db.query(`
    INSERT IGNORE INTO billing_rates (rate_type, amount) VALUES
    ('hourly', 20.00),
    ('per_minute', 0.40)
  `);

  console.log('Seed complete!');
  process.exit();
}

seed();