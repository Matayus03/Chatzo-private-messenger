import type { Request, Response } from "express";
import friendshipService from "../services/friendshipService.js";

async function sendFriendRequest(req: Request, res: Response) {
    try {

        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({
                message: "Missing userId"
            });
        }

        const friendship = await friendshipService.sendFriendRequest(req.user.id, userId);

        return res.status(201).json({
            message: "Friend request sent successfully",
            friendship
        });

    } catch (err) {
        if (err instanceof Error) {
            if (err.message === "Invalid request") {
                return res.status(400).json({
                    message: err.message
                });
            }

            if (err.message === "User id not found") {
                return res.status(404).json({
                    message: err.message
                });
            }

            if (err.message === "Users are already friends") {
                return res.status(409).json({
                    message: err.message
                });
            }

            if (err.message === "Friend request already sent") {
                return res.status(409).json({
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

async function getPendingRequests(req: Request, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const requests = await friendshipService.getPendingRequests(req.user.id);

        return res.status(200).json({
            requests
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

async function rejectFriendship(req: Request, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const { requesterId } = req.body;

        if (!requesterId) {
            return res.status(400).json({
                message: "Missing requesterId"
            });
        }

        const friendship = await friendshipService.rejectFriendship(req.user.id, requesterId);

        return res.status(200).json({
            message: "Friend request rejected",
            friendship
        });

    } catch (err) {
        if (err instanceof Error) {
            if (err.message === "Friend request not found") {
                return res.status(404).json({
                    message: err.message
                });
            }

            if (err.message === "Invalid friend request") {
                return res.status(400).json({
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

async function getFriends(req: Request, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const friends = await friendshipService.getFriends(req.user.id);

        return res.status(200).json({
            friends
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

async function removeFriendship(req: Request, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({
                message: "Missing userId"
            });
        }

        const friendship = await friendshipService.removeFriendship(req.user.id, userId);

        return res.status(200).json({
            message: "Friend removed successfully",
            friendship
        });

    } catch (err) {
        if (err instanceof Error) {
            if (err.message === "Invalid request") {
                return res.status(400).json({
                    message: err.message
                });
            }

            if (err.message === "Relation not found") {
                return res.status(404).json({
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

async function acceptFriendship(req: Request, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const { requesterId } = req.body;

        if (!requesterId) {
            return res.status(400).json({
                message: "Missing requesterId"
            });
        }

        const friendship = await friendshipService.acceptFriendship(req.user.id, requesterId);

        return res.status(200).json({
            message: "Friend added successfully",
            friendship
        });

    } catch (err) {
        if (err instanceof Error) {
            if (err.message === "Friend request not found") {
                return res.status(404).json({
                    message: err.message
                });
            }

            if (err.message === "Invalid friend request") {
                return res.status(400).json({
                    message: err.message
                })
            }
        }

        console.error(err);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

export default {
    sendFriendRequest,
    getPendingRequests,
    rejectFriendship,
    getFriends,
    removeFriendship,
    acceptFriendship
}