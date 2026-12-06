import express from "express";
import Result from "../models/Result.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, async (req, res, next) => {
  try {
    const filter = ["admin", "faculty"].includes(req.user.role) ? {} : { user: req.user._id };
    const results = await Result.find(filter).populate("course", "code title");
    res.json({ results });
  } catch (error) { next(error); }
});

export default router;
