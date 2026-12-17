import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";

function createToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters.");
  }

  return jwt.sign({ sub: userId.toString() }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
}

function setAuthenticationCookie(response, token) {
  response.cookie("taskflow_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

export async function register(request, response, next) {
  try {
    const user = await User.create({
      name: request.body.name,
      email: request.body.email,
      password: request.body.password,
    });

    const token = createToken(user._id);
    setAuthenticationCookie(response, token);
    return sendSuccess(response, 201, { user });
  } catch (error) {
    return next(error);
  }
}

export async function login(request, response, next) {
  try {
    const user = await User.findOne({ email: request.body.email }).select("+password");
    const passwordMatches = user
      ? await user.comparePassword(request.body.password)
      : false;

    if (!passwordMatches) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
    }

    const token = createToken(user._id);
    setAuthenticationCookie(response, token);
    return sendSuccess(response, 200, { user });
  } catch (error) {
    return next(error);
  }
}

export function getCurrentUser(request, response) {
  return sendSuccess(response, 200, { user: request.user });
}

export function logout(_request, response) {
  response.clearCookie("taskflow_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return sendSuccess(response, 200, { message: "Signed out successfully." });
}
