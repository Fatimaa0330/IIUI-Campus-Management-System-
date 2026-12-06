import express from "express";
import Attendance from "../models/Attendance.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, async (req, res, next) => {
  try {
    const filter = ["admin", "faculty"].includes(req.user.role) ? {} : { user: req.user._id };
    const attendance = await Attendance.find(filter).populate("course", "code title");
    res.json({ attendance });
  } catch (error) { next(error); }
});

export default router;
