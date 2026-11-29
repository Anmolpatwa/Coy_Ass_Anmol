import Swipe from "../models/Swipe.js";
import User from "../models/User.js";

export async function getFeed(req, res, next) {
  try {
    const swiped = await Swipe.find({ userId: req.user._id }).select("targetUserId");
    const excludedIds = [req.user._id, ...swiped.map(s => s.targetUserId)];
    const profiles = await User.find({ _id: { $nin: excludedIds }, isDemoUser: false })
      .select("name age photo bio city interests")
      .limit(50)
      .lean();

    // Deliberately do not return incoming likes or admirer information.
    res.json({ profiles });
  } catch (error) {
    next(error);
  }
}
