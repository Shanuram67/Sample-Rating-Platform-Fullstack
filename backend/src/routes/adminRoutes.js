const express = require("express");
const router = express.Router();
const {
  getDashboardStats,
  createUser,
  createStore,
  listStores,
  listUsers,
  getUserDetails,
} = require("../controllers/adminController");
const {
  nameValidation,
  emailValidation,
  addressValidation,
  passwordValidation,
} = require("../utils/validators");
const { handleValidation } = require("../middleware/validationMiddleware");
const { authMiddleware, requireRole } = require("../middleware/authMiddleware");

// All admin routes require ADMIN role
router.use(authMiddleware, requireRole("ADMIN"));

// Dashboard stats
router.get("/dashboard", getDashboardStats);

// Create user
router.post(
  "/users",
  [nameValidation, emailValidation, addressValidation, passwordValidation],
  handleValidation,
  createUser
);

// List users
router.get("/users", listUsers);

// Get user details
router.get("/users/:id", getUserDetails);

// Create store
router.post(
  "/stores",
  [
    nameValidation,
    emailValidation,
    addressValidation, // store address follows same address rule
  ],
  handleValidation,
  createStore
);

// List stores
router.get("/stores", listStores);

module.exports = router;
