import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  message: { type: String, required: true },
  audience: { type: String, enum: ["All", "Students", "Faculty"], default: "All" }
}, { timestamps: true });

export default mongoose.model("Announcement", announcementSchema);
