// controllers/ownerController.js
const db = require('../config/db');

exports.myStoreStats = (req, res) => {
  const ownerId = req.user?.id;
  if (!ownerId) return res.status(401).json({ message: 'Unauthorized' });

  const sql = `
    SELECT s.id, s.name, s.address,
           ROUND(AVG(r.rating), 2) AS avg_rating,
           COUNT(r.id) AS rating_count
    FROM stores s
    LEFT JOIN ratings r ON r.store_id = s.id
    WHERE s.owner_id = ?
    GROUP BY s.id
    LIMIT 1;
  `;
  db.get(sql, [ownerId], (err, row) => {
    if (err) {
      console.error('myStoreStats error:', err);
      return res.status(500).json({ message: 'DB error' });
    }
    if (!row) return res.status(404).json({ message: 'No store found for owner' });
    return res.json({
      id: row.id,
      name: row.name,
      address: row.address,
      avg_rating: row.avg_rating !== null ? Number(row.avg_rating) : null,
      rating_count: row.rating_count !== null ? Number(row.rating_count) : 0,
    });
  });
};

exports.myStoreRatings = (req, res) => {
  const ownerId = req.user?.id;
  if (!ownerId) return res.status(401).json({ message: 'Unauthorized' });

  const sql = `
    SELECT u.id AS user_id, u.name AS user_name, u.email, r.rating, r.created_at
    FROM ratings r
    JOIN users u ON u.id = r.user_id
    JOIN stores s ON s.id = r.store_id
    WHERE s.owner_id = ?
    ORDER BY r.created_at DESC
  `;
  db.all(sql, [ownerId], (err, rows) => {
    if (err) {
      console.error('myStoreRatings error:', err);
      return res.status(500).json({ message: 'DB error' });
    }
    return res.json(rows.map(r => ({
      user_id: r.user_id,
      user_name: r.user_name,
      email: r.email,
      rating: Number(r.rating),
      created_at: r.created_at,
    })));
  });
};
