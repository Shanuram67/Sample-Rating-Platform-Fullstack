// runMigrations.js (PostgreSQL)
const { pool, query } = require("./config/db"); // Assuming config/db.js is in the same directory or requires adjustment
const bcrypt = require('bcrypt'); // Required for proper password hashing (if you want to recalculate the hash)

const runMigrations = async () => {
  console.log("Starting PostgreSQL Migrations...");

  try {
    // 1. USERS Table
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(60) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        address VARCHAR(400),
        role VARCHAR(10) CHECK(role IN ('ADMIN', 'USER', 'OWNER')) NOT NULL DEFAULT 'USER',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. STORES Table
    await query(`
      CREATE TABLE IF NOT EXISTS stores (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        address VARCHAR(400),
        owner_id INTEGER,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
      );
    `);

    // 3. RATINGS Table
    await query(`
      CREATE TABLE IF NOT EXISTS ratings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        store_id INTEGER NOT NULL,
        rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, store_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE
      );
    `);

    // 4. Seeding Default Admin (Using standard SQL checks)
    const seedHash = '$2b$10$mDp7h0hnsOeWvUMNvHOEH/vI0F94sY4pYFpI3s'; // Ensure this is a valid bcrypt hash
    
    // Check if the default admin exists by email
    const { rows } = await query('SELECT id FROM users WHERE email = $1', ['admin@example.com']);
    
    if (rows.length === 0) {
      // If admin does not exist, insert them
      await query(
        `INSERT INTO users (name, email, password_hash, address, role) 
         VALUES ($1, $2, $3, $4, $5)`,
        ['Default System Administrator', 'admin@example.com', seedHash, 'Head Office', 'ADMIN']
      );
      console.log("Seeded default admin (admin@example.com / Admin@123!).");
    } else {
      console.log("Default admin already exists. Skipping seed.");
    }
    
    // Ensure `updated_at` column is updated on rating change using a trigger (PostgreSQL standard practice)
    await query(`
      CREATE OR REPLACE FUNCTION update_timestamp()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = NOW();
        RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);

    await query(`
      DROP TRIGGER IF EXISTS ratings_update_timestamp ON ratings;
      CREATE TRIGGER ratings_update_timestamp
      BEFORE UPDATE ON ratings
      FOR EACH ROW
      EXECUTE PROCEDURE update_timestamp();
    `);

    console.log("PostgreSQL Migrations finished successfully.");

  } catch (error) {
    console.error("PostgreSQL Migration Error:", error);
  }
};

runMigrations();