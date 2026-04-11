import {
  addStudent,
  studentByCourse,
  updateEmail,
  deleteByName,
} from "../controller/student.controller";

import express from "express";

const router = express.Router();

router.post("/", addStudent);
router.get("/:course", studentByCourse);
router.patch("/", updateEmail);
router.delete("/:name", deleteByName);

export default router;
