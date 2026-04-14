import { signup, signin, signout } from "../controller/eUser.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import express from "express";

const router = express.Router();

//Get routes
router.get("/signout", authMiddleware, signout);

//Post routes
router.post("/signup", signup);
router.post("/signin", signin);
export default router;
