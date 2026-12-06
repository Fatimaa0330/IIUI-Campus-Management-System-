import express from "express";
import mongoose from "mongoose";
import { protect } from "../middleware/auth.js";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Attendance from "../models/Attendance.js";
import Result from "../models/Result.js";

const router = express.Router();
router.use(protect, (req, res, next) => req.user.role === "faculty" ? next() : res.status(403).json({ message: "Faculty access only." }));

router.get("/students", async (req, res, next) => {
  try { const students = await User.find({ role: "user", status: "Active" }).select("name email rollNo department semester").sort({ name: 1 }); res.json({ students }); }
  catch (error) { next(error); }
});
router.get("/courses", async (req, res, next) => {
  try { const courses = await Course.find({}).sort({ code: 1 }); res.json({ courses }); }
  catch (error) { next(error); }
});
router.post("/attendance", async (req, res, next) => {
  try {
    const { studentId, courseId, present, total } = req.body;
    if (![studentId, courseId].every(mongoose.isValidObjectId)) return res.status(400).json({ message: "Select a valid student and course." });
    if (!Number.isInteger(present) || !Number.isInteger(total) || total < 1 || present < 0 || present > total) return res.status(400).json({ message: "Attendance must be whole numbers and attended classes cannot exceed total classes." });
    const [student, course] = await Promise.all([User.findOne({ _id: studentId, role: "user" }), Course.findById(courseId)]);
    if (!student || !course) return res.status(404).json({ message: "Student or course not found." });
    const record = await Attendance.findOneAndUpdate({ user: studentId, course: courseId }, { $set: { present, total } }, { new: true, upsert: true, runValidators: true });
    res.json({ attendance: record, message: "Attendance saved." });
  } catch (error) { next(error); }
});
router.post("/results", async (req, res, next) => {
  try {
    const { studentId, courseId, marks, grade, points } = req.body;
    if (![studentId, courseId].every(mongoose.isValidObjectId)) return res.status(400).json({ message: "Select a valid student and course." });
    if (!Number.isFinite(marks) || marks < 0 || marks > 100 || typeof grade !== "string" || !Number.isFinite(points) || points < 0 || points > 4) return res.status(400).json({ message: "Enter valid marks and grade details." });
    const [student, course] = await Promise.all([User.findOne({ _id: studentId, role: "user" }), Course.findById(courseId)]);
    if (!student || !course) return res.status(404).json({ message: "Student or course not found." });
    const result = await Result.findOneAndUpdate({ user: studentId, course: courseId }, { $set: { marks, grade, points } }, { new: true, upsert: true, runValidators: true });
    res.json({ result, message: "Result uploaded." });
  } catch (error) { next(error); }
});
export default router;
