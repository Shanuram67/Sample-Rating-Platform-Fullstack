// src/routes/authRoutes.js
const express = require("express");
const { body } = require("express-validator");
const router = express.Router();

const { signup, login, changePassword } = require("../controllers/authController");
const {
  nameValidation,
  emailValidation,
  addressValidation,
  passwordValidation,
} = require("../utils/validators");
const { handleValidation } = require("../middleware/validationMiddleware");
const { authMiddleware } = require("../middleware/authMiddleware");

/*
  NOTE:
  - signup: expects { name, email, address, password }
  - login: expects { email, password }
  - change-password: expects { oldPassword, newPassword } (user must be logged in)
*/

// Normal User Signup
router.post(
  "/signup",
  [
    nameValidation,
    emailValidation,
    // address optional but validated for max length in utils
    addressValidation,
    // password field for signup must be validated (field name: "password")
    passwordValidation,
  ],
  handleValidation,
  signup
);

// Login (all roles)
// For login we only need to check presence & basic email format; passwordValidation can be stricter but it's okay to reuse it
router.post(
  "/login",
  [
    emailValidation,
    // ensure password is present. We can be lenient here; reuse a simple check:
    body("password").exists().withMessage("Password is required"),
  ],
  handleValidation,
  login
);

// Change password (all logged-in users)
// Expecting body: { oldPassword, newPassword }
// newPassword must follow the passwordValidation rules (we recreate them for field name newPassword)
const newPasswordValidation = [
  body("newPassword")
    .isLength({ min: 8, max: 16 })
    .withMessage("New password must be 8–16 characters.")
    .matches(/[A-Z]/)
    .withMessage("New password must contain at least one uppercase letter.")
    .matches(/[!@#$%^&*(),.?\":{}|<>_\-]/)
    .withMessage("New password must contain at least one special character."),
];

router.post(
  "/change-password",
  authMiddleware,
  [
    body("oldPassword").notEmpty().withMessage("oldPassword is required"),
    ...newPasswordValidation,
  ],
  handleValidation,
  changePassword
);

module.exports = router;
