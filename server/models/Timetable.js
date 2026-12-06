import mongoose from "mongoose";

const timetableSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  day: { type: String, enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], required: true },
  startTime: { type: String, required: true }, // "09:00"
  endTime: { type: String, required: true },   // "10:30"
  room: { type: String, required: true, trim: true },
  teacher: { type: String, default: "" }
}, { timestamps: true });

export default mongoose.model("Timetable", timetableSchema);
