import userController from "../controllers/userController.js";
import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", userController.register);

router.post("/login", userController.login);

router.post("/verify-email", userController.verifyEmail);

router.get("/me", authMiddleware, userController.me);

export default router;