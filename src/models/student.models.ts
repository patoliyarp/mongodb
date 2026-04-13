import mongoose from "mongoose";

const student = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "student name must me required"],
      min: [3, "username must be 3 character or more"],
      max: [20, "Username cannot exceed 20 characters."],
      trim: true,
    },
    age: {
      type: Number,
      required: [true, "age must me required"],
    },
    email: {
      type: String,
      required: [true, "Email required"],
      lowercase: true,
      unique: true,
      match: [/.+@.+\..+/, "Invalid email"],
    },
    course: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

export const Student = mongoose.model("Student", student);
