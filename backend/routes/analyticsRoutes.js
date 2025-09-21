// backend/routes/analyticsRoutes.js
import express from "express";
import { getAnalyticsReport } from "../controllers/analyticsController.js";

const router = express.Router();

// GET /api/analytics?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
router.get("/analytics", getAnalyticsReport);

export default router;
