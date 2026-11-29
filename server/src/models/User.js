import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  age: { type: Number, required: true, min: 18 },
  photo: { type: String, required: true },
  bio: { type: String, default: "" },
  city: { type: String, default: "" },
  interests: [{ type: String }],
  isDemoUser: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
