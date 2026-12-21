import express from "express";
const router = express.Router();

import {getChat, sendMessage} from "../controller/chat.controller.js";

// http://localhost:8080/api/chat
router.get("/", getChat);
router.post("/", sendMessage);

export default router;