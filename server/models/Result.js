import mongoose from "mongoose";

const resultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  marks: { type: Number, min: 0, max: 100, required: true },
  grade: { type: String, required: true },
  points: { type: Number, min: 0, max: 4, required: true }
}, { timestamps: true });

export default mongoose.model("Result", resultSchema);
