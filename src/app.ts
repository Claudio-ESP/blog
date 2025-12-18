import express from "express";
import authRoutes from "./routes/authRoutes";
import postRoutes from "./routes/postRoutes";
import {
  jsonErrorHandler,
  notFoundHandler,
  genericErrorHandler,
} from "./middleware/errorHandler";

const app = express();

app.use(express.json());
app.use(jsonErrorHandler);

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

app.use(notFoundHandler);
app.use(genericErrorHandler);

export default app;
