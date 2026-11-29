import { Router } from "express";
import { createSwipe } from "../controllers/swipeController.js";
const router = Router();
router.post("/", createSwipe);
export default router;
