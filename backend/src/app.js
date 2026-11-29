
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const pool = require('./db');
const uploadRoutes = require('./routes/upload');
const authRoutes = require('./routes/auth');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    project: 'OfferTrust',
    message: 'Backend is running'
  });
});

// LOGIN
app.use('/api/auth', authRoutes);

// DASHBOARD STATS
app.get('/api/stats', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*)::int AS total_offers,
        COUNT(*) FILTER (WHERE verification_status = 'Verified')::int AS verified,
        COUNT(*) FILTER (WHERE verification_status = 'Pending')::int AS pending,
        COUNT(*) FILTER (WHERE verification_status = 'Rejected')::int AS rejected
      FROM offers
    `);

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET ALL OFFERS
app.get('/api/offers', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        o.*,
        u.full_name AS candidate_name,
        c.company_name
      FROM offers o
      LEFT JOIN users u ON o.candidate_id = u.id
      LEFT JOIN companies c ON o.company_id = c.id
      ORDER BY o.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADD OFFER
app.post('/api/offers', async (req, res) => {
  try {
    const {
      candidate_id,
      company_id,
      job_title
    } = req.body;

    if (!candidate_id || !company_id || !job_title) {
      return res.status(400).json({
        message: 'Candidate, company and job title are required'
      });
    }

    const offerId = `OT-${new Date().getFullYear()}-${Date.now()}`;

    const result = await pool.query(
      `INSERT INTO offers
      (offer_id, candidate_id, company_id, job_title,
       employment_status, verification_status)
       VALUES ($1, $2, $3, $4, 'Offered', 'Pending')
       RETURNING *`,
      [offerId, candidate_id, company_id, job_title]
    );

    res.status(201).json({
      success: true,
      offer: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// VERIFY OFFER
app.patch('/api/offers/:id/verify', async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const result = await client.query(
      `UPDATE offers
       SET verification_status = 'Verified',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [req.params.id]
    );

    if (!result.rows.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Offer not found' });
    }

    await client.query(
      `INSERT INTO verification_events
       (offer_id, action, remarks)
       VALUES ($1, 'Verified', $2)`,
      [result.rows[0].id, req.body.remarks || 'Verified from dashboard']
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Offer verified successfully',
      offer: result.rows[0]
    });

  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ message: error.message });
  } finally {
    client.release();
  }
});

// PUBLIC OFFER VERIFICATION
app.get('/api/verify/:code', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        o.offer_id,
        o.job_title,
        o.verification_status,
        c.company_name
       FROM offers o
       LEFT JOIN companies c ON o.company_id = c.id
       WHERE o.offer_id = $1`,
      [req.params.code]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        verified: false,
        message: 'Offer record not found'
      });
    }

    res.json({
      verified: result.rows[0].verification_status === 'Verified',
      offer: result.rows[0]
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DOCUMENT UPLOAD
app.use('/api/upload', uploadRoutes);

// SERVER ERROR HANDLER
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    message: 'Something went wrong',
    error: err.message
  });
});

module.exports = app;
