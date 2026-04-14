import express from "express";
import { authRoleMiddleware } from "../middleware/authRole.middleware";
import { authMiddleware } from "../middleware/auth.middleware";
import {
  addProduct,
  updateProduct,
  deleteProduct,
  productBySlug,
  searchProducts,
} from "../controller/product.controller";

const router = express.Router();

router.get("/:slug", productBySlug);
router.get("/", searchProducts);
//admin routers
router.post("/", authMiddleware, authRoleMiddleware("admin"), addProduct);
router.patch(
  "/:id",
  authMiddleware,
  authRoleMiddleware("admin"),
  updateProduct,
);

router.delete(
  "/:id",
  authMiddleware,
  authRoleMiddleware("admin"),
  deleteProduct,
);

export default router;
