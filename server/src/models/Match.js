import mongoose from "mongoose";

const matchSchema = new mongoose.Schema({
  users: {
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    validate: v => v.length === 2
  },
  pairKey: { type: String, required: true, unique: true },
  matchedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model("Match", matchSchema);
