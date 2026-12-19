import dns from "dns";

dns.setServers([
  "8.8.8.8",
  "1.1.1.1"
]);

import "dotenv/config";

import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";
import addRoutes from "./routes/addRoutes.js";
import { renderNewsPreviewHtml } from "./controllers/newsPreviewController.js";

// ROUTES

import newsRoutes from "./routes/newsRoutes.js";
import superAdminRoutes from "./routes/superAdminRoutes.js";
import authRouter from "./routes/authRoutes.js";
import mediaRoutes from "./routes/mediaRoutes.js";
import Notificationrouter from "./routes/SupAdmNotRoutes.js";
import Contactrouter from "./routes/contactRoutes.js";

// EXPRESS APP

const app = express();

const PORT = process.env.PORT;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDirectory = path.join(__dirname, "uploads");
console.log("UPLOAD DIRECTORY:", uploadDirectory);

// GLOBAL MIDDLEWARE

app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  }),
);

app.use(
  "/uploads",
  express.static(uploadDirectory)
);

// NEWS ROUTES

app.use("/api/news", newsRoutes);

// MEDIA ROUTES

app.use("/api/media", mediaRoutes);

// SUPER ADMIN ROUTES

app.use("/api/super-admin", superAdminRoutes);

// AUTH ROUTES

app.use("/api/auth", authRouter);

// NEWS PREVIEW (SSR Open Graph HTML before SPA fallback)

app.get("/news/:id", renderNewsPreviewHtml);

// TEST ROUTE

app.get("/", (req, res) => {
  return res.json({
    success: true,
    message: "News Tooth Backend Server is Running 🚀",
  });
});

// contact us route
app.use("/api/contact", Contactrouter);

// GLOBAL ERROR HANDLER

app.use((error, req, res, next) => {
  console.error("GLOBAL SERVER ERROR:", error);

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
});

app.use(
  "/api/super-admin-notifications",
  Notificationrouter,
);

// ads
app.use("/api/ads", addRoutes);

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);

    });
  } catch (error) {
    console.error("SERVER STARTUP FAILED:", error);

    process.exit(1);
  }
};

startServer();