import type { Request, Response } from "express";
import userService from "../services/userService.js";

async function register(req: Request, res: Response) {
    try {
        const { username, email, password, publicKey} = req.body;

        if (!username || !email || !password || !publicKey) {
            return res.status(400).json({
                message: "Missing Fields"
            });
        }

        const user = await userService.register(username, email, password, publicKey);

        return res.status(201).json({
            message: "Registration pending email verification",
            email: user.email
        });

    } catch (err) {
        if (err instanceof Error) {
            if (err.message === "Email already exist") {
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

async function login(req: Request, res: Response) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Missing fields"
            });
        }

        const { user, token } = await userService.login(email, password);

        return res.status(200).json({
            message: "Login successful", user, token
        });

    } catch (err) {
        if (err instanceof Error) {
            if (err.message === "Invalid Credentials") {
                return res.status(401).json({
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

async function me(req: Request, res: Response) {
    try {

        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        return res.status(200).json({
            user: req.user
        });
    
    } catch (err) {
        console.error(err);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

async function getAllUsers(req: Request, res: Response) {
    try {
        const users = await userService.getAllUsers();

        return res.status(200).json({
            users
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

async function verifyEmail(req: Request, res: Response) {
    try {
        const { email, code } = req.body;

        if (!email || !code) {
            return res.status(400).json({
                message: "Missing fields"
            });
        }

        const { user, token } = await userService.verifyEmail(email, code);

        return res.status(201).json({
            message: "Email verified successfully", user, token
        });

    } catch (err) {
        if (err instanceof Error) {
            if (err.message === "Registration not found") {
                return res.status(404).json({
                    message: err.message
                });
            }

            if (err.message === "Verification code expired") {
                return res.status(410).json({
                    message: err.message
                });
            }

            if (err.message === "Invalid verification code") {
                return res.status(401).json({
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

async function searchUsers(req: Request, res: Response) {
    try {

        if(!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const { username } = req.query;

        if (typeof username !== "string") {
            return res.status(400).json({
                message: "Invalid username"
            });
        }

        const users = await userService.searchUsers(username, req.user.id);

        return res.status(200).json({
            users
        });

    } catch (err) {
        if (err instanceof Error) {
            if (err.message === "Invalid request") {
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

async function getRandomUsers(req: Request, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const userId = req.user.id;

        const users = await userService.getRandomUsers(userId);

        return res.status(200).json({
            users
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

async function updatePushToken(req: Request, res: Response) {
    try {
        if(!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const userId = req.user.id;

        const { pushToken } = req.body;

        if (!pushToken) {
            return res.status(400).json({
                message: "pushToken is required"
            });
        }

        await userService.updatePushToken(userId, pushToken);

        return res.status(200).json({
            message: "Push token updated successfully"
        });

    } catch (err) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

export default {
    register,
    login,
    me,
    getAllUsers,
    verifyEmail,
    searchUsers,
    getRandomUsers,
    updatePushToken
}