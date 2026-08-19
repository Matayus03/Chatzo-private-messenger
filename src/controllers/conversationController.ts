import type { Request, Response } from "express";
import conversationService from "../services/conversationService.js";

async function openPrivateConversation(req: Request, res: Response) {
    try {

        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({
                message: "Missing userId"
            });
        }

        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const jwtUserId = req.user.id;

        const conversationId = await conversationService.openPrivateConversation(jwtUserId, userId);

        return res.status(200).json({
            conversationId
        });

    } catch (err) {
        if (err instanceof Error) {
            if (err.message === "Users are not friends") {
                return res.status(403).json({
                    message: err.message
                });
            }
            
        }

        console.error(err);
        
        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

async function getMessages(req: Request, res: Response) {
    try {
        const { conversationId }  = req.params;

        if (!conversationId) {
            return res.status(400).json({
                message: "Missing conversationId"
            });
        }

        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const id = Number(conversationId);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid conversationId"
            });
        }

        const userId = req.user.id;

        const messages = await conversationService.getMessages(id, userId);

        return res.status(200).json({
            messages
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

async function createMessage(req: Request, res: Response) {
    try {
        const { content } = req.body;

        if (!content || typeof content !== "string" || !content.trim()) {
            return res.status(400).json({
                message: "Invalid content"
            });
        }

        const { conversationId } = req.params;

        const id = Number(conversationId);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid conversationId"
            });
        }

        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const userId = req.user.id;

        const message = await conversationService.createMessage(id, userId, content);

        return res.status(200).json({
            message
        });

    } catch (err) {
        if (err instanceof Error) {
            if (err.message === "Forbidden") {
                return res.status(403).json({
                    message: err.message
                });
            }

            if (err.message === "Users are not friends") {
                return res.status(403).json({
                    message: err.message
                });
            }
        }

        console.error(err);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

async function getConversationUser(req: Request, res: Response) {
    try {
        const { conversationId } = req.params;
        
        const id = Number(conversationId);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid conversationId"
            });
        }

        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const userId = req.user.id;

        const conversationUser = await conversationService.getConversationUser(id, userId);

        return res.status(200).json({
            conversationUser
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

export default {
    openPrivateConversation,
    getMessages,
    createMessage,
    getConversationUser
}