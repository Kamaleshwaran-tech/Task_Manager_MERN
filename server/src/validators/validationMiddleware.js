import { validationResult } from "express-validator";
import AppError from "../utils/AppError.js";

export function handleValidation(request, _response, next) {
  const result = validationResult(request);
  if (result.isEmpty()) return next();

  return next(
    new AppError(
      400,
      "VALIDATION_ERROR",
      "Request data is invalid.",
      result.array().map(({ path, msg }) => ({ field: path, message: msg })),
    ),
  );
}
