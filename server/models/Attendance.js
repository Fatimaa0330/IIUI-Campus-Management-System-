import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  present: { type: Number, default: 0, min: 0 },
  total: { type: Number, default: 0, min: 0 }
}, { timestamps: true });

export default mongoose.model("Attendance", attendanceSchema);
