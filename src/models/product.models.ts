import mongoose from "mongoose";
import { nanoid } from "nanoid";
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "student name must me required"],
      min: [3, "username must be 3 character or more"],
      max: [20, "Username cannot exceed 20 characters."],
      trim: true,
    },
    sku: {
      type: String,
      unique: true,
      lowercase: true,
      index: true,
    },
    category: {
      type: String,
    },
    price: {
      type: Number,
      required: true,
      validate: {
        validator: function (value: number) {
          return value > 0;
        },
        message: "price need to be grater than 0",
      },
    },
    stock: {
      type: Number,
      require: true,
      default: 0,
    },
    instock: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

productSchema.index({ name: "text" });

productSchema.pre("save", function () {
  if (!this.isModified("name")) return;

  const slugBase = this.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // replace spaces & symbols
    .replace(/(^-|-$)+/g, "");

  const uniqueid = nanoid(6);
  this.sku = `${slugBase}-${uniqueid}`;
});

export const Product = mongoose.model("Product", productSchema);
