const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME
});

pool.getConnection((err, conn) => {
  if (err) return console.error('DB connection failed:', err);
  console.log('MySQL connected');
  conn.release();
});

module.exports = pool.promise();