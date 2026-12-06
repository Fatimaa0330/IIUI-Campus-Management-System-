import express from "express";
import Timetable from "../models/Timetable.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Returns an error text if the slot is invalid or clashes with another class in the same room.
async function checkSlot(body, ignoreId) {
  const { course, day, startTime, endTime, room } = body;
  if (!course || !day || !startTime || !endTime || !room) return "Please fill all fields.";
  if (!DAYS.includes(day)) return "Please choose a valid day.";
  if (startTime >= endTime) return "End time must be after start time.";
  const sameRoom = await Timetable.find({ day, room: new RegExp(`^${room.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") });
  const clash = sameRoom.find(item => String(item._id) !== String(ignoreId) && startTime < item.endTime && endTime > item.startTime);
  if (clash) return `Room ${room} is already booked on ${day} from ${clash.startTime} to ${clash.endTime}.`;
  return null;
}

router.get("/", protect, async (req, res, next) => {
  try {
    const slots = await Timetable.find().populate("course", "code title teacher").sort({ startTime: 1 });
    slots.sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.startTime.localeCompare(b.startTime));
    res.json({ timetable: slots });
  } catch (error) { next(error); }
});

router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const problem = await checkSlot(req.body);
    if (problem) return res.status(400).json({ message: problem });
    const slot = await Timetable.create(req.body);
    await slot.populate("course", "code title teacher");
    res.status(201).json({ slot, message: "Class added to the timetable." });
  } catch (error) { next(error); }
});

router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const problem = await checkSlot(req.body, req.params.id);
    if (problem) return res.status(400).json({ message: problem });
    const slot = await Timetable.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate("course", "code title teacher");
    if (!slot) return res.status(404).json({ message: "Timetable entry not found." });
    res.json({ slot, message: "Timetable updated." });
  } catch (error) { next(error); }
});

router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const slot = await Timetable.findByIdAndDelete(req.params.id);
    if (!slot) return res.status(404).json({ message: "Timetable entry not found." });
    res.json({ message: "Class removed from the timetable." });
  } catch (error) { next(error); }
});

export default router;
