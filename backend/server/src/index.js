
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes           from "./routes/auth.js";
import serviceRoutes        from "./routes/services.js";
import productRoutes        from "./routes/products.js";
import galleryRoutes        from "./routes/gallery.js";
import tagRoutes            from "./routes/tags.js";
import userRoutes           from "./routes/users.js";
import engagementRoutes     from "./routes/engagement.js";
import analyticsRoutes      from "./routes/analytics.js";
import fullAnalyticsRoutes  from "./routes/fullanalytics.js";
import testimonialRoutes    from "./routes/testimonials.js";
import surveyRoutes         from "./routes/surveys.js";
import emailCampaignsRouter from "./routes/email-campaigns.js";
import inquiryRoutes        from "./routes/inquiries.js";
import interestRoutes       from "./routes/interests.js";
import invitationRoutes     from "./routes/invitations.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app       = express();

const allowedOrigins = [
  "https://gallery-app-3gs1.onrender.com",
  "https://gallery-app-be-5vq2.onrender.com",
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:5000",
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    console.warn(`⚠️  CORS blocked: ${origin}`);
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
}));

app.use((req, res, next) => {
  res.setHeader("Cross-Origin-Opener-Policy",   "same-origin-allow-popups");
  res.setHeader("Cross-Origin-Embedder-Policy", "unsafe-none");
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) =>
  res.json({ message: "GalleryPro API is running 🚀" })
);

app.get("/api/health", (_req, res) =>
  res.json({ status: "ok", timestamp: new Date() })
);

app.use("/auth",                authRoutes);
app.use("/api/services",        serviceRoutes);
app.use("/api/products",        productRoutes);
app.use("/api/gallery",         galleryRoutes);
app.use("/api/tags",            tagRoutes);
app.use("/api/users",           userRoutes);
app.use("/api/engagement",      engagementRoutes);
app.use("/api/analytics",       analyticsRoutes);
app.use("/api/analytics",       fullAnalyticsRoutes);
app.use("/api/email-campaigns", emailCampaignsRouter);
app.use("/api/testimonials",    testimonialRoutes);
app.use("/api/surveys",         surveyRoutes);
app.use("/api/inquiries",       inquiryRoutes);
app.use("/api/interests",       interestRoutes);
app.use("/api/invitations",     invitationRoutes);

app.use((err, req, res, next) => {
  console.error("❌ Error:", err.message);
  res.status(err.status || 500).json({ error: err.message || "Internal Server Error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`✅ Allowed origins: ${allowedOrigins.join(", ")}`);
});