import express from "express";
import Announcement from "../models/Announcement.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === "user") filter = { audience: { $in: ["All", "Students"] } };
    if (req.user.role === "faculty") filter = { audience: { $in: ["All", "Faculty"] } };
    const announcements = await Announcement.find(filter).sort({ createdAt: -1 });
    res.json({ announcements });
  } catch (error) { next(error); }
});

router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const { title, message, audience } = req.body;
    if (!title || !message) return res.status(400).json({ message: "Please fill all fields." });
    const announcement = await Announcement.create({ title, message, audience });
    res.status(201).json({ announcement, message: "Announcement published." });
  } catch (error) { next(error); }
});

router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const { title, message, audience } = req.body;
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id, { title, message, audience }, { new: true, runValidators: true }
    );
    if (!announcement) return res.status(404).json({ message: "Announcement not found." });
    res.json({ announcement, message: "Announcement updated." });
  } catch (error) { next(error); }
});

router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) return res.status(404).json({ message: "Announcement not found." });
    res.json({ message: "Announcement deleted." });
  } catch (error) { next(error); }
});

export default router;
