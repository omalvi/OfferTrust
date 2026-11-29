
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

pool.on('connect', () => {
  console.log('OfferTrust Database Connected!');
});

pool.on('error', (err) => {
  console.error('Database error:', err.message);
});

module.exports = pool;
