import mongoose from "mongoose";

const usersSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "student name must me required"],
      minlength: [3, "username must be 3 character or more"],
      maxlength: [20, "Username cannot exceed 20 characters."],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email required"],
      lowercase: true,
      unique: true,
      match: [/.+@.+\..+/, "Invalid email"],
    },
    borrowedBook: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Books",
      },
    ],
  },
  { timestamps: true },
);
usersSchema.index({ email: 1 }, { unique: true });
export const User = mongoose.model("User", usersSchema);
