import User from "../models/User.js";

// Assignment scope: one fixed demo user, no external authentication.
export async function attachDemoUser(req, res, next) {
  try {
    const email = process.env.DEMO_USER_EMAIL || "demo@coy.local";
    const user = await User.findOne({ isDemoUser: true });
    if (!user) {
      return res.status(503).json({ message: "Demo user is missing. Run npm run seed." });
    }
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
