import express from "express";
import Complaint from "../models/Complaint.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id }).populate("user", "name email").sort({ createdAt: -1 });
    res.json({ complaints });
  } catch (error) { next(error); }
});

router.get("/all", protect, adminOnly, async (req, res, next) => {
  try {
    const complaints = await Complaint.find().populate("user", "name email rollNo").sort({ createdAt: -1 });
    res.json({ complaints });
  } catch (error) { next(error); }
});

router.post("/", protect, async (req, res, next) => {
  try {
    const { subject, description } = req.body;
    if (!subject || !description) return res.status(400).json({ message: "Please fill all fields." });
    const complaint = await Complaint.create({ user: req.user._id, subject, description });
    res.status(201).json({ complaint, message: "Complaint submitted." });
  } catch (error) { next(error); }
});

router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const update = {};
    if (req.body.status !== undefined) update.status = req.body.status;
    if (req.body.response !== undefined) update.response = req.body.response;
    const complaint = await Complaint.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true })
      .populate("user", "name email rollNo");
    if (!complaint) return res.status(404).json({ message: "Complaint not found." });
    res.json({ complaint, message: "Complaint updated." });
  } catch (error) { next(error); }
});

router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found." });
    res.json({ message: "Complaint deleted." });
  } catch (error) { next(error); }
});

export default router;
