import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  title: { type: String, required: true, trim: true },
  teacher: { type: String, default: "" },
  credits: { type: Number, required: true, min: 1, max: 6 },
  department: { type: String, default: "Software Engineering", trim: true },
  semester: { type: Number, default: 1, min: 1, max: 8 }
}, { timestamps: true });

export default mongoose.model("Course", courseSchema);
