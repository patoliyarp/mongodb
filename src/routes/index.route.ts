import studentRouter from "./student.route";
import bookRoute from "./book.route";
import userRoute from "./user.route";
import express from "express";

const router = express.Router();

router.use("/api/v1/student", studentRouter);
router.use("/api/v1/book", bookRoute);
router.use("/api/v1/user", userRoute);

export default router;
