import express from "express";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

import mainRouter from "./routes/index.route";
import { errorMiddleware } from "./middleware/error.middleware";

app.use(mainRouter);

app.use(errorMiddleware);

export { app };
