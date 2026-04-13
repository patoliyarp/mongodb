import { Request, Response, NextFunction } from "express";
import { Student } from "../models/student.models";
import { ApiError } from "../utils/ApiError";

async function addStudent(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, age, email, course } = req.body;

    if (!name || !age || !email || !course) {
      return next(new ApiError("all fields are required", 400));
    }

    const existingUser = await Student.findOne({ email });

    if (existingUser) {
      return next(new ApiError("student already exists", 409));
    }

    const newStudent = await Student.create({ name, age, email, course });

    res.status(201).json({
      success: true,
      message: "student added successfully",
      student: newStudent,
    });
  } catch (error) {
    next(error);
  }
}

async function studentByCourse(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { course } = req.params;

    if (!course) {
      return next(new ApiError("course name is required", 400));
    }

    const students = await Student.find({
      course: { $regex: `^${course}$`, $options: "i" },
    }).lean();

    if (students.length === 0) {
      return next(new ApiError("there are no student exists", 404));
    }

    res.status(200).json({
      success: true,
      message: "student find successfully",
      students,
    });
  } catch (error) {
    next(error);
  }
}

async function updateEmail(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, newEmail } = req.body;

    if (!email || !newEmail) {
      return next(new ApiError("emails are required", 400));
    }

    const student = await Student.findOneAndUpdate(
      { email },
      { $set: { email: newEmail } },
      { new: true, runValidators: true },
    );

    if (!student) {
      return next(new ApiError("student not find", 404));
    }

    res.status(200).json({
      success: true,
      message: "email updated successfully",
      student,
    });
  } catch (error) {
    next(error);
  }
}

async function deleteByName(req: Request, res: Response, next: NextFunction) {
  try {
    const { name } = req.params;

    if (!name) {
      return next(new ApiError("name is required", 400));
    }

    const student = await Student.deleteOne({ name });
    if (student.deletedCount === 0) {
      return next(new ApiError("student not find", 404));
    }

    res.status(200).json({
      success: true,
      message: "student deleted successfully",
      student,
    });
  } catch (error) {
    next(error);
  }
}

export { addStudent, studentByCourse, updateEmail, deleteByName };
