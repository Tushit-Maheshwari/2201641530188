import express from "express";
import { loggerMiddleware } from "./middleware/loggermiddleware";

const app = express();
app.use(express.json());
app.use(loggerMiddleware);

app.get("/", (req, res) => {
  res.send("Hello from Logging Middleware!");
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});