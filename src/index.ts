import dotenv from "dotenv";
dotenv.config();
import { app } from "./app";
import { connectDB } from "./config/db.config";
import { ApiError } from "./utils/ApiError";
connectDB()
  .then(() => {
    app.listen(3000, () => {
      console.log("sever listen of:3000");
    });
  })
  .catch((err) => new ApiError(`error while connect db:${err}`, 500));
