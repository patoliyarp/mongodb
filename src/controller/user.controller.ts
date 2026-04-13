import { User } from "../models/users.models";
import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";
import { Book } from "../models/book.models";
import mongoose from "mongoose";

async function registerUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return next(new ApiError("please provide name and email", 400));
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new ApiError("user already exists", 400));
    }
    const user = await User.create({ name, email });

    res.status(200).json({
      success: true,
      message: "user created successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
}
async function borrowBook(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email, bookId } = req.body;
    console.log("ma", name, email, bookId);
    if (!name || !email || !bookId) {
      return next(new ApiError("please provide name and email", 400));
    }
    if (!mongoose.Types.ObjectId.isValid(bookId)) {
      return next(new ApiError("invalid book id", 400));
    }
    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({ name, email, borrowedBook: [] });
    }
    const bookExists = await Book.findById(bookId);
    if (!bookExists) {
      return next(new ApiError("Book not found", 404));
    }

    await User.findOneAndUpdate(
      { email },
      { $addToSet: { borrowedBook: bookId } }, // prevents duplicates
      { new: true },
    );
    res.status(201).json({
      success: true,
      message: "book add successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
}

async function borrowedBook(req: Request, res: Response, next: NextFunction) {
  try {
    const email = req.params.email;
    if (!email) {
      return next(new ApiError("please provide email to find ", 400));
    }
    const user = await User.findOne({ email }).populate("borrowedBook").lean();

    if (!user) {
      return next(new ApiError("User not found", 404));
    }

    res.status(200).json({
      success: true,
      message: "Books fetched successfully",
      borrowedBooks: user.borrowedBook,
    });
  } catch (error) {
    next(error);
  }
}

export { registerUser, borrowedBook, borrowBook };
