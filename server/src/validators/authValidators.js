import { body } from "express-validator";

export const registerValidator = [
  body("name")
    .isString()
    .withMessage("Name must be text.")
    .bail()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage("Name must contain 2 to 60 characters."),
  body("email")
    .isEmail()
    .withMessage("Enter a valid email address.")
    .bail()
    .normalizeEmail()
    .isLength({ max: 254 })
    .withMessage("Email is too long."),
  body("password")
    .isString()
    .withMessage("Password must be text.")
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage("Password must contain 8 to 72 characters.")
    .custom((password) => Buffer.byteLength(password, "utf8") <= 72)
    .withMessage("Password must be no more than 72 bytes."),
];

export const loginValidator = [
  body("email").isEmail().withMessage("Enter a valid email address.").normalizeEmail(),
  body("password")
    .isString()
    .withMessage("Password must be text.")
    .bail()
    .notEmpty()
    .withMessage("Password is required."),
];
