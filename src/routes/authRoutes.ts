import { Router } from "express";
import { signup, login, getProfile } from "../controllers/authController.ts";
import { authenticate } from "../middleware/authMiddleware.ts";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/profile", authenticate, getProfile);

export default router;
