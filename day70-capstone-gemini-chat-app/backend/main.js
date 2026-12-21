import express from "express";
import dotenv from "dotenv";
import dbConnection from "./config/dbConnection.config.js";
import cors from "cors";
dotenv.config();
import chatRoutes from "./routes/chat.route.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/chat", chatRoutes);

dbConnection();
app.listen(process.env.PORT, () => {
    console.log(`Server running on ${process.env.PORT}`)
});