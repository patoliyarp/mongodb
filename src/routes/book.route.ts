import {
  addBook,
  avgPriceByCategory,
  deleteBook,
  getBook,
  updateBook,
} from "../controller/book.controller";

import express from "express";

const router = express.Router();

router.post("/", addBook);
router.patch("/:id", updateBook);
router.delete("/:id", deleteBook);
router.get("/", getBook);
router.get("/average-price-by-category", avgPriceByCategory);
export default router;
