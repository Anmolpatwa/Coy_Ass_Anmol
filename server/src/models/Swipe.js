import mongoose from "mongoose";

const swipeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  targetUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  action: { type: String, enum: ["like", "pass"], required: true }
}, { timestamps: true });

swipeSchema.index({ userId: 1, targetUserId: 1 }, { unique: true });

export default mongoose.model("Swipe", swipeSchema);
