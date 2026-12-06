import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Complaint from "../models/Complaint.js";
import Announcement from "../models/Announcement.js";
import Timetable from "../models/Timetable.js";
import Attendance from "../models/Attendance.js";
import Result from "../models/Result.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();
router.use(protect, adminOnly);

const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const FIELDS = ["name", "email", "rollNo", "employeeId", "department", "designation", "phone", "semester", "status"];

function clean(user) {
  const obj = user.toObject();
  delete obj.password;
  return obj;
}

// ---------- Dashboard numbers ----------
router.get("/stats", async (req, res, next) => {
  try {
    const [students, activeStudents, faculty, courses, announcements, classes, pending, inProgress, resolved,
      recentComplaints, recentStudents, byDepartment] = await Promise.all([
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "user", status: "Active" }),
      User.countDocuments({ role: "faculty" }),
      Course.countDocuments(),
      Announcement.countDocuments(),
      Timetable.countDocuments(),
      Complaint.countDocuments({ status: "Pending" }),
      Complaint.countDocuments({ status: "In Progress" }),
      Complaint.countDocuments({ status: "Resolved" }),
      Complaint.find().populate("user", "name").sort({ createdAt: -1 }).limit(5),
      User.find({ role: "user" }).select("-password").sort({ createdAt: -1 }).limit(5),
      User.aggregate([{ $match: { role: "user" } }, { $group: { _id: "$department", count: { $sum: 1 } } }, { $sort: { count: -1 } }])
    ]);
    res.json({
      students, activeStudents, faculty, courses, announcements, classes,
      complaints: { pending, inProgress, resolved, total: pending + inProgress + resolved },
      recentComplaints, recentStudents,
      byDepartment: byDepartment.map(item => ({ department: item._id || "Not set", count: item.count }))
    });
  } catch (error) { next(error); }
});

// ---------- Students and Faculty (same code, different role) ----------
function peopleRouter(role, label) {
  const r = express.Router();

  r.get("/", async (req, res, next) => {
    try {
      const filter = { role };
      if (req.query.status) filter.status = req.query.status;
      const search = (req.query.search || "").trim();
      if (search) {
        const rx = new RegExp(escapeRegex(search), "i");
        filter.$or = [{ name: rx }, { email: rx }, { rollNo: rx }, { employeeId: rx }, { department: rx }];
      }
      const people = await User.find(filter).select("-password").sort({ createdAt: -1 });
      res.json({ people });
    } catch (error) { next(error); }
  });

  r.post("/", async (req, res, next) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required." });
      if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters." });
      if (await User.findOne({ email: email.toLowerCase() })) return res.status(400).json({ message: "This email is already registered." });

      const data = { role, password: await bcrypt.hash(password, 10) };
      FIELDS.forEach(field => { if (req.body[field] !== undefined && req.body[field] !== "") data[field] = req.body[field]; });
      const person = await User.create(data);
      res.status(201).json({ person: clean(person), message: `${label} added successfully.` });
    } catch (error) { next(error); }
  });

  r.put("/:id", async (req, res, next) => {
    try {
      const person = await User.findOne({ _id: req.params.id, role });
      if (!person) return res.status(404).json({ message: `${label} not found.` });

      if (req.body.email && req.body.email.toLowerCase() !== person.email) {
        if (await User.findOne({ email: req.body.email.toLowerCase() })) return res.status(400).json({ message: "This email is already registered." });
      }
      FIELDS.forEach(field => { if (req.body[field] !== undefined) person[field] = req.body[field]; });
      if (req.body.password) {
        if (req.body.password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters." });
        person.password = await bcrypt.hash(req.body.password, 10);
      }
      await person.save();
      res.json({ person: clean(person), message: `${label} updated successfully.` });
    } catch (error) { next(error); }
  });

  r.delete("/:id", async (req, res, next) => {
    try {
      const person = await User.findOneAndDelete({ _id: req.params.id, role });
      if (!person) return res.status(404).json({ message: `${label} not found.` });
      await Promise.all([
        Complaint.deleteMany({ user: person._id }),
        Attendance.deleteMany({ user: person._id }),
        Result.deleteMany({ user: person._id })
      ]);
      res.json({ message: `${label} deleted.` });
    } catch (error) { next(error); }
  });

  return r;
}

router.use("/students", peopleRouter("user", "Student"));
router.use("/faculty", peopleRouter("faculty", "Faculty member"));

export default router;
