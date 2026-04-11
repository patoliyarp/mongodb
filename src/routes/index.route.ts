import studentRouter from "./student.route";

import express from "express";

const router = express.Router();

router.use("/api/v1/student", studentRouter);

export default router;
