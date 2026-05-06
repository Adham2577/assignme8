
import express from "express";
import { connectDB } from "./config/db.js";
import routes from "./routes/books.js";

const app = express();
app.use(express.json());

const db = await connectDB();

app.use((req, res, next) => {
  req.db = db;
  next();
});

app.use("/", routes);

app.listen(3000, () => console.log("Server running on 3000"));
