import mongoose from "mongoose";
import { Order } from "../models/order.models";
import { Product } from "../models/product.models";
import { User } from "../models/eUser.models";
import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";

// analytics.controller.js
async function getRevenueByCategory(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const RevenueByCategory = await Order.aggregate([
      { $unwind: "$items" },
      {
        $lookup: {
          from: "products",
          localField: "items.product",
          foreignField: "_id",
          as: "orderedProduct",
        },
      },
      { $unwind: "$orderedProduct" },
      {
        $group: {
          _id: "$orderedProduct.category",
          total_revenue: { $sum: "$totalPrice" },
        },
      },
    ]);
    if (!RevenueByCategory) {
      return next(new ApiError("not found", 404));
    }

    res.status(200).json({
      success: true,
      message: "get success",
      RevenueByCategory,
    });
  } catch (error) {
    next(error);
  }
}
const topSellingProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await Order.aggregate([
      { $match: { orderstatus: { $ne: "cancelled" } } },

      { $unwind: "$items" },

      {
        $group: {
          _id: "$items.product",
          totalSold: { $sum: "$items.quantity" },
          totalRevenue: { $sum: { $multiply: ["$items.quantity", 1] } },
        },
      },

      { $sort: { totalSold: -1 } },
      { $limit: 3 },

      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },

      {
        $project: {
          _id: 0,
          productId: "$_id",
          name: "$product.name",
          category: "$product.category",
          price: "$product.price",
          totalSold: 1,
          totalRevenue: {
            $round: [{ $multiply: ["$totalSold", "$product.price"] }, 2],
          },
        },
      },
    ]);

    return res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const dailySalesReport = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    //  range from query params: ?from=2024-01-01&to=2024-01-31
    const { from, to } = req.query;

    const matchStage: Record<string, unknown> = {
      orderstatus: { $ne: "cancelled" },
    };

    if (from || to) {
      matchStage.createdAt = {
        ...(from && { $gte: new Date(from as string) }),
        ...(to && { $lte: new Date(to as string) }),
      };
    }

    const data = await Order.aggregate([
      { $match: matchStage },

      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          totalRevenue: { $sum: "$totalPrice" },
          totalOrders: { $sum: 1 },
          avgOrderValue: { $avg: "$totalPrice" },
        },
      },

      {
        $project: {
          _id: 0,
          date: "$_id",
          totalRevenue: { $round: ["$totalRevenue", 2] },
          totalOrders: 1,
          avgOrderValue: { $round: ["$avgOrderValue", 2] },
        },
      },

      { $sort: { date: -1 } },
    ]);

    return res.status(200).json({
      success: true,
      totalDays: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export { getRevenueByCategory, topSellingProducts, dailySalesReport };
