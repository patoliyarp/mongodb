import studentRouter from "./student.route";
import bookRoute from "./book.route";
import userRoute from "./user.route";
import usersRoute from "./eUser.route";
import productRoute from "./product.route";
import orderRoute from "./order.route";
import analyticRoute from "./analytic.route";
import express from "express";

const router = express.Router();

router.use("/api/v1/student", studentRouter);
router.use("/api/v1/book", bookRoute);
router.use("/api/v1/user", userRoute);
router.use("/api/v1/users", usersRoute);
router.use("/api/v1/product", productRoute);
router.use("/api/v1/order", orderRoute);
router.use("/api/v1/analytics", analyticRoute);

export default router;
