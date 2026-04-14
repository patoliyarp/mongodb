import express from "express";
import cookieParser from "cookie-parser";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

import mainRouter from "./routes/index.route";
import { errorMiddleware } from "./middleware/error.middleware";

app.use(mainRouter);

app.use(errorMiddleware);

export { app };
