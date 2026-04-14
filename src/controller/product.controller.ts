import { Product } from "../models/product.models";
import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/ApiError";
import mongoose from "mongoose";

const addProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, price, stock, inStock, category } = req.body;

    //check if required fields is not empty
    if (!name?.trim() || price == null || stock == null) {
      return next(new ApiError("please enter required fields", 400));
    }

    const productRef = await Product.create({
      name,
      price,
      stock,
      instock: inStock,
      category,
    });

    return res.status(201).json({
      success: true,
      message: "product add successfully",
      product: productRef,
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new ApiError("Invalid product ID", 400));
    }

    const product = await Product.findById(id);
    if (!product) {
      return next(new ApiError("product not found", 404));
    }

    type ProductUpdateFields = {
      name?: string;
      price?: number;
      stock?: number;
      category?: string;
    };

    const data: Array<keyof ProductUpdateFields> = [
      "name",
      "price",
      "stock",
      "category",
    ];

    const allowedFields = ["name", "price", "stock", "category"];
    const updates: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined && req.body[field] !== "") {
        updates[field] = req.body[field];
      }
    }

    Object.assign(product, updates);
    await product.save();

    return res
      .status(200)
      .json({ success: true, message: "product update success fully" });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new ApiError("Invalid product ID", 400));
    }
    //find product from database
    const product = await Product.findById(id);

    //check the product
    if (!product) {
      return next(new ApiError("Product not found", 404));
    }

    //delete data from database
    await Product.findOneAndDelete({ _id: id });

    return res
      .status(200)
      .json({ success: true, message: "product deleted successfully" });
  } catch (error) {
    next(error);
  }
};

const productBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { slug } = req.params;
    const productData = await Product.findOne({ slug });
    console.log("this route call");
    if (!productData) {
      return next(new ApiError("Product not found", 404));
    }

    return res.status(200).json({
      success: true,
      productData: productData,
    });
  } catch (error) {
    next(error);
  }
};

const searchProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { q, page = "1", limit = "10" } = req.query;

    if (!q || !(q as string).trim()) {
      return next(new ApiError("Search query is required", 400));
    }

    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(50, parseInt(limit as string));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(
        { $text: { $search: q as string } },
        { score: { $meta: "textScore" } },
      )
        .sort({ score: { $meta: "textScore" } })
        .skip(skip)
        .limit(limitNum)
        .lean(),

      Product.countDocuments({ $text: { $search: q as string } }),
    ]);

    return res.status(200).json({
      success: true,
      query: q,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      products,
    });
  } catch (error) {
    next(error);
  }
};

export {
  addProduct,
  updateProduct,
  deleteProduct,
  productBySlug,
  searchProducts,
};
