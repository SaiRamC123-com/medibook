import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.ts";
import appointmentRoutes from "./routes/appointmentRoutes.ts";
import { notFoundHandler, errorHandler } from "./middleware/errorMiddleware.ts";

const app = express();

app.use(cors({
    origin: [
        "http://127.0.0.1:5173",
        "http://localhost:5173"
    ]
}));

app.use(express.json());
app.use(express.static("public"));

// Health & root routes
app.get("/", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "Appointment Booking Backend is working!"
    });
});

app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/appointments", appointmentRoutes);

// 404 and centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
