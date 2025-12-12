// routes/storeRoutes.js
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const storeController = require('../controllers/storeController');

// GET /api/stores?name=&address=&sortBy=&sortOrder=&includeUserRating=true
router.get('/', authMiddleware, storeController.listStores);

// POST /api/stores/:storeId/rating
router.post('/:storeId/rating', authMiddleware, storeController.upsertRating);

// DELETE /api/stores/:storeId/rating  (optional)
router.delete('/:storeId/rating', authMiddleware, storeController.deleteRating);

module.exports = router;
