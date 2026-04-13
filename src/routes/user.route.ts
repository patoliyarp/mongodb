import { borrowedBook, borrowBook } from "../controller/user.controller";

import express from "express";

const router = express.Router();

// router.post("/", addStudent);
router.get("/:email/borrowed-books", borrowedBook);
router.post("/", borrowBook);
// router.patch("/", updateEmail);
// router.delete("/:name", deleteByName);

export default router;
