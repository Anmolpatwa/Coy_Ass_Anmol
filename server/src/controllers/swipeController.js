import mongoose from "mongoose";
import Swipe from "../models/Swipe.js";
import User from "../models/User.js";
import Match from "../models/Match.js";
import { makePairKey } from "../utils/match.js";

export async function createSwipe(req, res, next) {
  const { targetUserId, action } = req.body || {};

  if (!mongoose.isValidObjectId(targetUserId)) {
    return res.status(400).json({ message: "A valid targetUserId is required." });
  }
  if (!["like", "pass"].includes(action)) {
    return res.status(400).json({ message: 'action must be "like" or "pass".' });
  }
  if (String(req.user._id) === String(targetUserId)) {
    return res.status(400).json({ message: "You cannot swipe on your own profile." });
  }

  try {
    const target = await User.findOne({ _id: targetUserId, isDemoUser: false }).select("_id");
    if (!target) return res.status(404).json({ message: "Profile not found." });

    // A swipe is immutable in this assignment: a profile cannot be swiped twice.
    try {
      await Swipe.create({ userId: req.user._id, targetUserId, action });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ message: "You have already swiped on this profile." });
      }
      throw error;
    }

    let match = null;
    if (action === "like") {
      const reverseLike = await Swipe.findOne({
        userId: targetUserId,
        targetUserId: req.user._id,
        action: "like"
      }).select("_id");

      if (reverseLike) {
        const pairKey = makePairKey(req.user._id, targetUserId);
        const ids = [String(req.user._id), String(targetUserId)].sort();
        match = await Match.findOneAndUpdate(
          { pairKey },
          { $setOnInsert: { pairKey, users: ids, matchedAt: new Date() } },
          { upsert: true, new: true }
        ).populate("users", "name age photo bio city interests");
      }
    }

    res.status(201).json({
      success: true,
      action,
      isMatch: Boolean(match),
      match
    });
  } catch (error) {
    next(error);
  }
}
