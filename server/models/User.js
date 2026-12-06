import mongoose from "mongoose";

// role "user" = student (kept so old data keeps working), "faculty", "admin"
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ["user", "faculty", "admin"], default: "user" },
  rollNo: { type: String, default: "", trim: true },
  employeeId: { type: String, default: "", trim: true },
  department: { type: String, default: "Software Engineering", trim: true },
  designation: { type: String, default: "", trim: true },
  phone: { type: String, default: "", trim: true },
  semester: { type: Number, default: 1, min: 1, max: 8 },
  status: { type: String, enum: ["Active", "Inactive"], default: "Active" }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
