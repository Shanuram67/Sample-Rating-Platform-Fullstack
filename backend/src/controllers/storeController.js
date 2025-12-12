// controllers/storeController.js
const db = require('../config/db');

// Helper to build where clauses and params
function buildFilters(q) {
  const filters = [];
  const params = [];
  if (q.name) {
    filters.push(`s.name LIKE ?`);
    params.push(`%${q.name}%`);
  }
  if (q.address) {
    filters.push(`s.address LIKE ?`);
    params.push(`%${q.address}%`);
  }
  const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  return { where, params };
}

exports.listStores = (req, res) => {
  const q = req.query || {};
  const includeUserRating = String(q.includeUserRating || '').toLowerCase() === 'true';
  const sortBy = q.sortBy === 'address' ? 's.address' : 's.name';
  const sortOrder = String(q.sortOrder || 'ASC').toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
  const userId = req.user?.id;

  const { where, params } = buildFilters(q);

  // If includeUserRating and user authenticated, we'll add a LEFT JOIN subquery for that user's rating.
  // We'll compute avg and count across ratings joined to stores.
  let userJoin = '', groupByUser = '', userSelect = '';
  if (includeUserRating && userId) {
    userJoin = `LEFT JOIN (SELECT store_id, rating AS user_rating FROM ratings WHERE user_id = ?) ur ON ur.store_id = s.id`;
    params.unshift(userId); // put userId at start because of how we construct query
    groupByUser = ', ur.user_rating';
    userSelect = ', ur.user_rating';
  }

  const sql = `
    SELECT s.id, s.name, s.email, s.address,
           ROUND(AVG(r.rating), 2) AS avg_rating,
           COUNT(r.id) AS rating_count
           ${userSelect || ''}
    FROM stores s
    LEFT JOIN ratings r ON r.store_id = s.id
    ${userJoin}
    ${where}
    GROUP BY s.id ${groupByUser}
    ORDER BY ${sortBy} ${sortOrder};
  `;

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error("listStores error:", err);
      return res.status(500).json({ message: 'DB error' });
    }
    // Normalize numeric fields (sqlite returns numbers or strings)
    const out = rows.map(r => ({
      id: r.id,
      name: r.name,
      email: r.email,
      address: r.address,
      avg_rating: r.avg_rating !== null ? Number(r.avg_rating) : null,
      rating_count: r.rating_count !== null ? Number(r.rating_count) : 0,
      ...(includeUserRating && userId ? { user_rating: r.user_rating ?? null } : {}),
    }));
    return res.json(out);
  });
};

exports.upsertRating = (req, res) => {
  const userId = req.user?.id;
  const storeId = Number(req.params.storeId);
  const rating = Number(req.body.rating);

  if (!userId) return res.status(401).json({ message: 'Unauthorized' });
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(422).json({ message: 'Rating must be an integer between 1 and 5' });
  }

  // check store exists
  db.get('SELECT id FROM stores WHERE id = ?', [storeId], (err, store) => {
    if (err) {
      console.error('upsertRating find store error:', err);
      return res.status(500).json({ message: 'DB error' });
    }
    if (!store) return res.status(404).json({ message: 'Store not found' });

    // Check if rating exists -> update else insert
    db.get('SELECT id FROM ratings WHERE user_id = ? AND store_id = ?', [userId, storeId], (err, existing) => {
      if (err) {
        console.error('upsertRating select rating error:', err);
        return res.status(500).json({ message: 'DB error' });
      }

      if (existing) {
        const sql = `UPDATE ratings SET rating = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
        db.run(sql, [rating, existing.id], function (uerr) {
          if (uerr) {
            console.error('upsertRating update error:', uerr);
            return res.status(500).json({ message: 'DB error' });
          }
          // Return the updated rating row
          db.get('SELECT * FROM ratings WHERE id = ?', [existing.id], (e2, row) => {
            if (e2) return res.status(500).json({ message: 'DB error' });
            return res.json({ message: 'Updated', rating: row });
          });
        });
      } else {
        const sql = `INSERT INTO ratings (user_id, store_id, rating, created_at, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`;
        db.run(sql, [userId, storeId, rating], function (ierr) {
          if (ierr) {
            console.error('upsertRating insert error:', ierr);
            return res.status(500).json({ message: 'DB error' });
          }
          const insertedId = this.lastID;
          db.get('SELECT * FROM ratings WHERE id = ?', [insertedId], (e2, row) => {
            if (e2) return res.status(500).json({ message: 'DB error' });
            return res.json({ message: 'Saved', rating: row });
          });
        });
      }
    });
  });
};

exports.deleteRating = (req, res) => {
  const userId = req.user?.id;
  const storeId = Number(req.params.storeId);
  if (!userId) return res.status(401).json({ message: 'Unauthorized' });

  db.run('DELETE FROM ratings WHERE user_id = ? AND store_id = ?', [userId, storeId], function (err) {
    if (err) {
      console.error('deleteRating error:', err);
      return res.status(500).json({ message: 'DB error' });
    }
    if (this.changes === 0) return res.status(404).json({ message: 'Rating not found' });
    return res.json({ message: 'Deleted' });
  });
};
