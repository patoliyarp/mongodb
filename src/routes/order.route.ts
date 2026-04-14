import express from "express";
import { authRoleMiddleware } from "../middleware/authRole.middleware";
import { authMiddleware } from "../middleware/auth.middleware";
import { placeOrder } from "../controller/order.controller";

const router = express.Router();

router.post("/", authMiddleware, placeOrder);

export default router;
