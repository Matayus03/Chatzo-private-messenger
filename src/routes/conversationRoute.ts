import conversationController from "../controllers/conversationController.js";
import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

router.post("/private", authMiddleware, conversationController.openPrivateConversation);

router.post("/:conversationId/messages", authMiddleware, conversationController.createMessage);

router.get("/:conversationId/messages", authMiddleware, conversationController.getMessages);

router.get("/:conversationId/user", authMiddleware, conversationController.getConversationUser);

export default router;