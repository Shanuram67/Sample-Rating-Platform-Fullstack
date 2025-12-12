// routes/ownerRoutes.js
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const ownerController = require('../controllers/ownerController');

router.get('/my-store/stats', authMiddleware, ownerController.myStoreStats);
router.get('/my-store/ratings', authMiddleware, ownerController.myStoreRatings);

module.exports = router;
