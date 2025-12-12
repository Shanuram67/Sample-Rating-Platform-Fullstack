const { body } = require("express-validator");

// Common validation rules
const nameValidation = body("name")
  .isString() // Checks if it's a string
  .isLength({ min: 2, max: 60 }) // Changed min from 20 to 2, as 20 seems too high for a minimum name length
  .withMessage("Name must be a string between 2 and 60 characters.");

const addressValidation = body("address")
  .optional() // Allows the field to be absent or null/undefined
  .isString() // Checks if it's a string if present
  .isLength({ max: 400 })
  .withMessage("Address can be at most 400 characters.");

const emailValidation = body("email")
  .isEmail()
  .withMessage("Invalid email format.");

const passwordValidation = body("password")
  .isLength({ min: 8, max: 16 })
  .withMessage("Password must be 8–16 characters long.")
  .matches(/[A-Z]/)
  .withMessage("Password must contain at least one uppercase letter.")
  .matches(/[!@#$%^&*(),.?":{}|<>_\-]/)
  .withMessage("Password must contain at least one special character.");
  
const ratingValidation = body("rating")
  .isInt({ min: 1, max: 5 })
  .withMessage("Rating must be an integer between 1 and 5.");

// The signupValidator must be an array of validation chains
const signupValidator = [
  // Reusing the common validation rules for name and email
  // Note: For signup, these are typically required, so ensure your common rules
  // don't include .optional() if they are required in this context.
  
  // Custom validation for name (making it required for signup)
  body("name")
    .isString()
    .isLength({ min: 2, max: 60 }) // Adjusted min to 2 to be more practical
    .withMessage("Name must be between 2 and 60 characters and a string."),

  // Custom validation for email (making it required for signup)
  body("email")
    .isEmail()
    .withMessage("Valid email required"),

  // Custom validation for address (making it optional for signup)
  body("address")
    .optional() // Allows it to be skipped
    .isString()
    .isLength({ max: 400 })
    .withMessage("Address cannot exceed 400 characters and must be a string"),

  // Reusing the password validation
  passwordValidation,
];


module.exports = {
  nameValidation,
  addressValidation,
  emailValidation,
  signupValidator,
  passwordValidation,
  ratingValidation,
};