import friendshipController from "../controllers/friendshipController.js";
import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

router.post("/request", authMiddleware, friendshipController.sendFriendRequest);

router.get("/requests", authMiddleware, friendshipController.getPendingRequests);

router.get("/", authMiddleware, friendshipController.getFriends);

router.patch("/request/reject", authMiddleware, friendshipController.rejectFriendship);

router.patch("/remove", authMiddleware, friendshipController.removeFriendship);

router.patch("/request/accept", authMiddleware, friendshipController.acceptFriendship);

export default router;