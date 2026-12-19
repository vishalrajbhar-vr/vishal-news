import express from "express";
import { sendContactMessage } from "../controllers/ContactController.js";

const Contactrouter = express.Router();

Contactrouter.post("/send", sendContactMessage);

export default Contactrouter;