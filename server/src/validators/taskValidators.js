import { body, param, query } from "express-validator";
import AppError from "../utils/AppError.js";

const taskFields = ["title", "description", "priority", "status", "dueDate"];

function validateAllowedFields(allowedFields, requireOne = false) {
  return (request, _response, next) => {
    const bodyValue = request.body;
    if (!bodyValue || typeof bodyValue !== "object" || Array.isArray(bodyValue)) {
      return next(
        new AppError(400, "VALIDATION_ERROR", "Request body must be a JSON object."),
      );
    }

    const keys = Object.keys(bodyValue);
    const unknownFields = keys.filter((key) => !allowedFields.includes(key));
    if (unknownFields.length > 0) {
      return next(
        new AppError(
          400,
          "VALIDATION_ERROR",
          "Request contains unsupported fields.",
          unknownFields.map((field) => ({
            field,
            message: "This field cannot be set in this request.",
          })),
        ),
      );
    }

    if (requireOne && !keys.some((key) => allowedFields.includes(key))) {
      return next(
        new AppError(
          400,
          "VALIDATION_ERROR",
          "Provide at least one field to update.",
        ),
      );
    }

    return next();
  };
}

export const validateTaskCreateFields = validateAllowedFields(taskFields);
export const validateTaskUpdateFields = validateAllowedFields(
  ["title", "description", "priority", "dueDate"],
  true,
);
export const validateTaskStatusFields = validateAllowedFields(["status"], true);

export const taskIdValidator = [
  param("id").isMongoId().withMessage("Task ID must be a valid MongoDB ID."),
];

export const createTaskValidator = [
  body("title")
    .isString()
    .withMessage("Title must be text.")
    .bail()
    .trim()
    .isLength({ min: 1, max: 120 })
    .withMessage("Title must contain 1 to 120 characters."),
  body("description")
    .optional()
    .isString()
    .withMessage("Description must be text.")
    .bail()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Description cannot exceed 2000 characters."),
  body("priority")
    .optional()
    .isIn(["Low", "Medium", "High"])
    .withMessage("Priority must be Low, Medium, or High."),
  body("status")
    .optional()
    .isIn(["Pending", "In Progress", "Completed"])
    .withMessage("Status is not supported."),
  body("dueDate")
    .isISO8601({ strict: true })
    .withMessage("Due date must be a valid ISO 8601 date.")
    .bail()
    .toDate(),
];

export const updateTaskValidator = [
  body("title")
    .optional()
    .isString()
    .withMessage("Title must be text.")
    .bail()
    .trim()
    .isLength({ min: 1, max: 120 })
    .withMessage("Title must contain 1 to 120 characters."),
  body("description")
    .optional()
    .isString()
    .withMessage("Description must be text.")
    .bail()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Description cannot exceed 2000 characters."),
  body("priority")
    .optional()
    .isIn(["Low", "Medium", "High"])
    .withMessage("Priority must be Low, Medium, or High."),
  body("dueDate")
    .optional()
    .isISO8601({ strict: true })
    .withMessage("Due date must be a valid ISO 8601 date.")
    .bail()
    .toDate(),
];

export const updateTaskStatusValidator = [
  body("status")
    .isIn(["Pending", "In Progress", "Completed"])
    .withMessage("Status must be Pending, In Progress, or Completed."),
];

export const listTasksValidator = [
  query("search")
    .optional()
    .isString()
    .withMessage("Search must be text.")
    .bail()
    .trim()
    .isLength({ max: 120 })
    .withMessage("Search cannot exceed 120 characters."),
  query("status")
    .optional()
    .isIn(["Pending", "In Progress", "Completed"])
    .withMessage("Status is not supported."),
  query("priority")
    .optional()
    .isIn(["Low", "Medium", "High"])
    .withMessage("Priority is not supported."),
  query("sort")
    .optional()
    .isIn(["dueDate", "recentlyCreated"])
    .withMessage("Sort must be dueDate or recentlyCreated."),
];
