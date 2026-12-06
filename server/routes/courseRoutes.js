import express from "express";
import Course from "../models/Course.js";
import Timetable from "../models/Timetable.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();
const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/", protect, async (req, res, next) => {
  try {
    const search = escapeRegex(req.query.search || "");
    const courses = await Course.find({
      $or: [
        { code: { $regex: search, $options: "i" } },
        { title: { $regex: search, $options: "i" } },
        { teacher: { $regex: search, $options: "i" } }
      ]
    }).sort({ createdAt: -1 });
    res.json({ courses });
  } catch (error) { next(error); }
});

router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json({ course, message: "Course added." });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: "A course with this code already exists." });
    next(error);
  }
});

router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!course) return res.status(404).json({ message: "Course not found." });
    res.json({ course, message: "Course updated." });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: "A course with this code already exists." });
    next(error);
  }
});

router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found." });
    await Timetable.deleteMany({ course: course._id });
    res.json({ message: "Course deleted." });
  } catch (error) { next(error); }
});

export default router;
