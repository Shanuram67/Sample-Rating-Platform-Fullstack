const db = require("../config/db");
const bcrypt = require("bcryptjs");

// Dashboard stats: total users, stores, ratings
const getDashboardStats = (req, res) => {
  const stats = {};

  db.serialize(() => {
    db.get("SELECT COUNT(*) AS total_users FROM users", (err, row) => {
      if (err) return res.status(500).json({ message: "DB error", error: err.message });
      stats.total_users = row.total_users;

      db.get("SELECT COUNT(*) AS total_stores FROM stores", (err2, row2) => {
        if (err2) return res.status(500).json({ message: "DB error", error: err2.message });
        stats.total_stores = row2.total_stores;

        db.get("SELECT COUNT(*) AS total_ratings FROM ratings", (err3, row3) => {
          if (err3) return res.status(500).json({ message: "DB error", error: err3.message });
          stats.total_ratings = row3.total_ratings;

          res.json(stats);
        });
      });
    });
  });
};

// Admin can create users for any role (ADMIN, USER, OWNER)
const createUser = async (req, res) => {
  const { name, email, password, address, role } = req.body;

  if (!["ADMIN", "USER", "OWNER"].includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    db.run(
      `
      INSERT INTO users (name, email, password_hash, address, role)
      VALUES (?, ?, ?, ?, ?)
    `,
      [name, email, hash, address, role],
      function (err) {
        if (err) return res.status(500).json({ message: "DB error", error: err.message });
        res.status(201).json({ message: "User created", userId: this.lastID });
      }
    );
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Admin add store
const createStore = (req, res) => {
  const { name, email, address, owner_id } = req.body;

  db.run(
    `
    INSERT INTO stores (name, email, address, owner_id)
    VALUES (?, ?, ?, ?)
  `,
    [name, email, address, owner_id || null],
    function (err) {
      if (err) return res.status(500).json({ message: "DB error", error: err.message });
      res.status(201).json({ message: "Store created", storeId: this.lastID });
    }
  );
};

// List stores with Name, Email, Address, Rating; filters + sort
const listStores = (req, res) => {
  const { name, email, address, sortBy = "name", sortOrder = "ASC" } = req.query;
  const allowedSort = ["name", "email", "address"];
  const orderBy = allowedSort.includes(sortBy) ? sortBy : "name";
  const orderDir = sortOrder.toUpperCase() === "DESC" ? "DESC" : "ASC";

  let query = `
    SELECT s.id, s.name, s.email, s.address,
           AVG(r.rating) AS avg_rating,
           COUNT(r.id) AS rating_count
    FROM stores s
    LEFT JOIN ratings r ON r.store_id = s.id
    WHERE 1=1
  `;
  const params = [];

  if (name) {
    query += " AND s.name LIKE ? ";
    params.push(`%${name}%`);
  }
  if (email) {
    query += " AND s.email LIKE ? ";
    params.push(`%${email}%`);
  }
  if (address) {
    query += " AND s.address LIKE ? ";
    params.push(`%${address}%`);
  }

  query += ` GROUP BY s.id ORDER BY ${orderBy} ${orderDir}`;

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ message: "DB error", error: err.message });
    res.json(rows);
  });
};

// List users (normal + admin + owners) with filters + sort
const listUsers = (req, res) => {
  const { name, email, address, role, sortBy = "name", sortOrder = "ASC" } = req.query;
  const allowedSort = ["name", "email", "address", "role"];
  const orderBy = allowedSort.includes(sortBy) ? sortBy : "name";
  const orderDir = sortOrder.toUpperCase() === "DESC" ? "DESC" : "ASC";

  let query = `
    SELECT id, name, email, address, role
    FROM users
    WHERE 1=1
  `;
  const params = [];

  if (name) {
    query += " AND name LIKE ? ";
    params.push(`%${name}%`);
  }
  if (email) {
    query += " AND email LIKE ? ";
    params.push(`%${email}%`);
  }
  if (address) {
    query += " AND address LIKE ? ";
    params.push(`%${address}%`);
  }
  if (role) {
    query += " AND role = ? ";
    params.push(role);
  }

  query += ` ORDER BY ${orderBy} ${orderDir}`;

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ message: "DB error", error: err.message });
    res.json(rows);
  });
};

// User details (if store owner: include rating)
const getUserDetails = (req, res) => {
  const { id } = req.params;

  db.get(
    "SELECT id, name, email, address, role FROM users WHERE id = ?",
    [id],
    (err, user) => {
      if (err) return res.status(500).json({ message: "DB error", error: err.message });
      if (!user) return res.status(404).json({ message: "User not found" });

      if (user.role !== "OWNER") {
        return res.json(user);
      }

      // If OWNER, include their store average rating
      const ownerId = user.id;
      const query = `
        SELECT AVG(r.rating) AS avg_rating
        FROM stores s
        JOIN ratings r ON r.store_id = s.id
        WHERE s.owner_id = ?
      `;
      db.get(query, [ownerId], (err2, row2) => {
        if (err2) return res.status(500).json({ message: "DB error", error: err2.message });

        res.json({
          ...user,
          store_avg_rating: row2 && row2.avg_rating ? row2.avg_rating : null,
        });
      });
    }
  );
};

module.exports = {
  getDashboardStats,
  createUser,
  createStore,
  listStores,
  listUsers,
  getUserDetails,
};
