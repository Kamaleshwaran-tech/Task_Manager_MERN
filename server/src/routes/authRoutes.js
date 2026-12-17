import { Router } from "express";
import {
  getCurrentUser,
  login,
  logout,
  register,
} from "../controllers/authController.js";
import { requireAuthentication } from "../middleware/authMiddleware.js";
import { handleValidation } from "../validators/validationMiddleware.js";
import { loginValidator, registerValidator } from "../validators/authValidators.js";

const router = Router();

router.post("/register", registerValidator, handleValidation, register);
router.post("/login", loginValidator, handleValidation, login);
router.get("/me", requireAuthentication, getCurrentUser);
router.post("/logout", logout);

export default router;
