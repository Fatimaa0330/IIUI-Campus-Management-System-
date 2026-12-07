import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import complaintRoutes from "./routes/complaintRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import resultRoutes from "./routes/resultRoutes.js";
import announcementRoutes from "./routes/announcementRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import timetableRoutes from "./routes/timetableRoutes.js";
import facultyRoutes from "./routes/facultyRoutes.js";
import { protect } from "./middleware/auth.js";
import { errorHandler } from "./middleware/errorHandler.js";
import Course from "./models/Course.js";
import Complaint from "./models/Complaint.js";
import Announcement from "./models/Announcement.js";

dotenv.config();
const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());
async function connectDB() {
  if (mongoose.connection.readyState >= 1) return;
  await mongoose.connect(process.env.MONGO_URI);
}

app.use(async (req, res, next) => {
  try { await connectDB(); next(); } catch (e) { next(e); }
});
app.get("/api", (req, res) => res.json({ message: "IIUI Campus API is running" }));
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/timetables", timetableRoutes);
app.use("/api/faculty", facultyRoutes);

app.get("/api/dashboard", protect, async (req, res, next) => {
  try {
    const courses = await Course.countDocuments();
    const complaints = await Complaint.countDocuments(req.user.role === "admin" ? {} : { user: req.user._id });
    const announcements = await Announcement.countDocuments();
    res.json({ courses, complaints, announcements });
  } catch (error) { next(error); }
});

app.use((req, res) => res.status(404).json({ message: "API route not found" }));
app.use(errorHandler);

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => {
      console.log("MongoDB connected");
      app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch(error => {
      console.log("Database connection failed:", error.message);
      process.exit(1);
    });
}

export default app;
