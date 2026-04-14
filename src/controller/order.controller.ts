import mongoose from "mongoose";
import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/ApiError";
import { Product } from "../models/product.models";
import { Order } from "../models/order.models";

async function placeOrder(req: Request, res: Response, next: NextFunction) {
  const session = await mongoose.startSession();
  try {
    const { userId, items } = req.body;
    console.log("items", items);
    // Validate items array
    if (!Array.isArray(items) || items.length === 0) {
      return next(
        new ApiError("Items array is required and cannot be empty", 400),
      );
    }

    // Validate each item shape
    for (const item of items) {
      if (!item.product || !mongoose.Types.ObjectId.isValid(item.product)) {
        return next(new ApiError(`Invalid product ID: ${item.product}`, 400));
      }
      if (
        !item.quantity ||
        typeof item.quantity !== "number" ||
        item.quantity < 1
      ) {
        return next(
          new ApiError("Each item must have a valid quantity (min 1)", 400),
        );
      }
    }
    //------- Start transaction for place order---------
    session.startTransaction();

    const productIds = items.map((item) => item.product);
    const products = await Product.find(
      { _id: { $in: productIds } },
      "name price stock",
    ).session(session);

    //validate each product and stock
    const productMap = new Map(products.map((p) => [p._id.toString(), p]));

    let totalPrice = 0;
    const stockUpdates = [];

    for (const item of items) {
      const product = productMap.get(item.product.toString());

      if (!product) {
        throw new ApiError(`Product not found: ${item.product}`, 404);
      }
      if (product.stock < item.quantity) {
        throw new ApiError(
          `Insufficient stock for "${product.name}". Available: ${product.stock}`,
          400,
        );
      }
      totalPrice += product.price * item.quantity;

      // Queue the stock decrement
      stockUpdates.push({
        updateOne: {
          filter: { _id: product._id },
          update: { $inc: { stock: -item.quantity } },
        },
      });
    }

    await Product.bulkWrite(stockUpdates, { session });

    //  Create the order
    const [order] = await Order.create(
      [
        {
          userId,
          items,
          totalPrice: Math.round(totalPrice * 100) / 100,
          orderstatus: "pending",
        },
      ],
      { session },
    );
    //commit changes
    await session.commitTransaction();

    //Step 7: Populate outside transaction (read-only, safe)
    const populatedOrder = await order.populate("items.product", "name price");
    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: populatedOrder,
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    // Always release the session
    session.endSession();
  }
}

export { placeOrder };

// async function placeOrder(req: Request, res: Response, next: NextFunction) {
//     try {

//     } catch (error) {
// next(error)
//     }
// }
