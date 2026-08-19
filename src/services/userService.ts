import userRepositories from "../repositories/userRepositories.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import pendingRegistrationRepositories from "../repositories/pendingRegistrationRepositories.js";
import emailService from "./emailService.js";


const saltRounds = 10;

async function register(username: string, email: string, password: string, publicKey: string) {
    const existingEmail = await userRepositories.findByEmail(email);

    if (existingEmail) {
        throw new Error("Email already exist");
    }

    const existingRegistrationEmail = await pendingRegistrationRepositories.findByEmail(email);

    if (existingRegistrationEmail) {
        await pendingRegistrationRepositories.deleteById(existingRegistrationEmail.id);
    }

    const passwordHash = await bcrypt.hash(password, saltRounds);

    const verificationCode = crypto.randomInt(100000, 1000000).toString();

    const verificationCodeHash = await bcrypt.hash(verificationCode, saltRounds);

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const pendingRegistration = await pendingRegistrationRepositories.createPendingRegistration(username, email, passwordHash, publicKey, verificationCodeHash, expiresAt);

    await emailService.sendVerificationEmail(email, verificationCode);

    return pendingRegistration;
    
}

async function login(email: string, password: string) {
    const user = await userRepositories.findByEmail(email);

    if (!user) {
        throw new Error("Invalid Credentials");
    }

    const passwordValid = await bcrypt.compare(password, user.hash_password);

    if (!passwordValid) {
        throw new Error("Invalid Credentials");
    }

    const token = jwt.sign({
        id: user.id,
        username: user.username
    },
        process.env.JWT_SECRET!,
    { expiresIn: "1h" }
    );

    const safeUser = {
        id: user.id,
        username: user.username
    }

    return {
        user: safeUser,
        token
    }
        

}

async function getAllUsers() {
    const users = await userRepositories.findAllUsers();

    return users;
}

async function verifyEmail(email: string, code: string) {
    const pendingRegistration = await pendingRegistrationRepositories.findByEmail(email);

    if (!pendingRegistration) {
        throw new Error("Registration not found");
    }

    if (new Date() > new Date(pendingRegistration.expires_at)) {
        await pendingRegistrationRepositories.deleteById(pendingRegistration.id);

        throw new Error("Verification code expired");
    }

    const codeValid = await bcrypt.compare(code, pendingRegistration.verification_code_hash);

    if (!codeValid) {
        throw new Error("Invalid verification code");
    }

    const user = await userRepositories.createUser(
        pendingRegistration.username,
        pendingRegistration.email,
        pendingRegistration.hash_password,
        pendingRegistration.public_key
    );

    const token = jwt.sign({
        id: user.id,
        username: user.username
    },
        process.env.JWT_SECRET!,
    {expiresIn: "1h"}
    );

    const safeUser = {
        id: user.id,
        username: user.username
    }

    await pendingRegistrationRepositories.deleteById(pendingRegistration.id);

    return {
        user: safeUser,
        token
    }
}

async function searchUsers(username: string, userId: number) {
    if (!username || username.trim() === "") {
        throw new Error("Invalid request");
    }

    const users = await userRepositories.searchByUsername(username.trim(), userId);

    const result = users.map(user => {

        let relationship: "none" | "friends" | "request_sent" | "request_received" = "none";

        if (user.status === 'accepted') {
            relationship = "friends";

        } else if (user.status === 'pending' && user.requester_id === userId) {
            relationship = "request_sent";

        } else if (user.status === 'pending') {
            relationship = "request_received";
        } 

        return {
            id: user.id,
            username: user.username,
            relationship
        };
    });

    return result;
}

async function getRandomUsers(userId: number) {
    const users = await userRepositories.findRandomUsers(userId);

    return users.map((user) => {
        let relationship: "none" | "friends" | "request_sent" | "request_received";

        if (!user.status) {
            relationship = "none";

        } else if (user.status === "accepted") {
            relationship = "friends";

        } else if (user.status === "pending" && user.requester_id === userId) {
            relationship = "request_sent";

        } else if (user.status === "pending" && user.requester_id !== userId) {
            relationship = "request_received";

        } else {
            relationship = "none";

        }

        return {
            id: user.id,
            username: user.username,
            relationship
        };
    });
}

async function updatePushToken(userId: number, pushToken: string) {
    await userRepositories.updatePushToken(userId, pushToken);
}

export default {
    register,
    login,
    getAllUsers,
    verifyEmail,
    searchUsers,
    getRandomUsers,
    updatePushToken
}