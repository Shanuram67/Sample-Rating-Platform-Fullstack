// config/db.js (PostgreSQL)
const { Pool } = require('pg');
require('dotenv').config();

// Configuration object for PostgreSQL connection
const dbConfig = {
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5432,
  // Add SSL settings if deploying to a service like Heroku or Render
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
};

// Create a new Pool instance for managing connections
const pool = new Pool(dbConfig);

pool.on('connect', () => {
  console.log('Connected to PostgreSQL database pool.');
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Helper function to execute simple queries
const query = (text, params) => pool.query(text, params);

module.exports = {
  pool,
  query,
};