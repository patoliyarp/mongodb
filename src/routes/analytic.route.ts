import express from "express";
import { authRoleMiddleware } from "../middleware/authRole.middleware";
import { authMiddleware } from "../middleware/auth.middleware";
import {
  getRevenueByCategory,
  topSellingProducts,
  dailySalesReport,
} from "../controller/analytic.controller";

const router = express.Router();

router.get("/revenue", getRevenueByCategory);
router.get("/topselling", topSellingProducts);
router.get("/salse", dailySalesReport);
//admin routers
// router.post("/", authMiddleware, authRoleMiddleware("admin"), addProduct);

export default router;
