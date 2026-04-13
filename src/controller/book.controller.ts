import { Request, Response, NextFunction } from "express";
import { Book } from "../models/book.models";
import { ApiError } from "../utils/ApiError";

async function addBook(req: Request, res: Response, next: NextFunction) {
  try {
    const { title, author, category, price } = req.body;
    if (!title || !author || !category || !price) {
      return next(new ApiError("all fields are required", 400));
    }

    const newBook = await Book.create({ title, author, category, price });

    res.status(200).json({
      success: true,
      message: "book added successfully",
      book: newBook,
    });
  } catch (error) {
    next(error);
  }
}

async function deleteBook(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    if (!id) {
      return next(new ApiError("id is required", 400));
    }
    const deletedBook = await Book.deleteOne({ _id: id });
    if (deletedBook.deletedCount == 0) {
      return next(new ApiError("can not find book", 404));
    }
    res.status(200).json({
      success: true,
      message: "book deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

async function updateBook(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = req.body;
    console.log("data", data);
    if (!id || !data) {
      return next(new ApiError("please provide id content to be update", 400));
    }

    const updatedBook = await Book.findByIdAndUpdate(id, data, {
      runValidators: true,
      returnDocument: "after",
    });

    if (!updatedBook) {
      return next(new ApiError("book data can not be updated", 400));
    }
    res.status(200).json({
      success: true,
      message: "book updated successfully",
      updatedBook,
    });
  } catch (error) {
    next(error);
  }
}

type FilterData = {
  category?: {};
};
async function getBook(req: Request, res: Response, next: NextFunction) {
  try {
    const query = req?.query?.category as string;

    console.log("req query", query);
    let filterData: FilterData = {};
    if (query) {
      filterData.category = { $regex: `^${query}$`, $options: "i" };
    }
    console.log("filter by category", filterData);

    const book = await Book.find(filterData);
    if (book.length === 0) {
      return next(new ApiError("book not found", 404));
    }
    res.status(200).json({
      success: true,
      message: "books find successfully",
      book,
    });
  } catch (error) {
    next(error);
  }
}

async function avgPriceByCategory(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const result = await Book.aggregate([
      {
        $group: {
          _id: "$category",
          averagePrice: { $avg: "$price" },
          totalBooks: { $sum: 1 },
        },
      },
      { $sort: { averagePrice: -1 } },
    ]);

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export { addBook, deleteBook, updateBook, getBook, avgPriceByCategory };
