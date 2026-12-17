import AppError from "../utils/AppError.js";

export function notFoundHandler(request, _response, next) {
  next(
    new AppError(
      404,
      "NOT_FOUND",
      `Route ${request.method} ${request.originalUrl} was not found.`,
    ),
  );
}

export function errorHandler(error, _request, response, _next) {
  let normalizedError = error;

  if (error?.type === "entity.parse.failed") {
    normalizedError = new AppError(400, "INVALID_JSON", "Request body must be valid JSON.");
  } else if (error?.name === "ValidationError") {
    normalizedError = new AppError(
      400,
      "VALIDATION_ERROR",
      "Request data is invalid.",
      Object.values(error.errors).map(({ path, message }) => ({ field: path, message })),
    );
  } else if (error?.code === 11000) {
    normalizedError = new AppError(409, "CONFLICT", "A record with that value already exists.");
  } else if (error?.name === "CastError") {
    normalizedError = new AppError(400, "INVALID_ID", "The supplied identifier is invalid.");
  } else if (!(error instanceof AppError)) {
    console.error(error);
    normalizedError = new AppError(500, "INTERNAL_ERROR", "An unexpected error occurred.");
  }

  const errorBody = {
    success: false,
    error: {
      code: normalizedError.code,
      message: normalizedError.message,
    },
  };

  if (normalizedError.details) {
    errorBody.error.details = normalizedError.details;
  }

  return response.status(normalizedError.statusCode).json(errorBody);
}
