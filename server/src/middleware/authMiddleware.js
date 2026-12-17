import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";

export async function requireAuthentication(request, _response, next) {
  try {
    const token = request.cookies?.taskflow_token;
    if (!token) {
      throw new AppError(401, "UNAUTHENTICATED", "Please sign in to continue.");
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      throw new AppError(401, "UNAUTHENTICATED", "Your session is invalid or has expired.");
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      throw new AppError(401, "UNAUTHENTICATED", "Your account is no longer available.");
    }

    request.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
