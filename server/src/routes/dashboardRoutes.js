import { Router } from "express";
import { getDashboardStats } from "../controllers/dashboardController.js";
import { requireAuthentication } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/stats", requireAuthentication, getDashboardStats);

export default router;
