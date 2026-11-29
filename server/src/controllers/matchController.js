import Match from "../models/Match.js";

export async function getMatches(req, res, next) {
  try {
    const matches = await Match.find({ users: req.user._id })
      .populate("users", "name age photo bio city interests")
      .sort({ matchedAt: -1 })
      .lean();

    const results = matches.map(match => ({
      id: match._id,
      matchedAt: match.matchedAt,
      profile: match.users.find(user => String(user._id) !== String(req.user._id))
    }));

    res.json({ matches: results });
  } catch (error) {
    next(error);
  }
}
