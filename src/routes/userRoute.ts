import userController from "../controllers/userController.js";
import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

router.post("/push-token", authMiddleware, userController.updatePushToken);

router.get("/", authMiddleware, userController.getAllUsers);

router.get("/search", authMiddleware, userController.searchUsers);

router.get("/random", authMiddleware, userController.getRandomUsers);

export default router;