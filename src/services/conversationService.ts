import conversationRepositories from "../repositories/conversationRepositories.js";
import friendshipRepositories from "../repositories/friendshipRepositories.js";
import { getIO } from "../socket/socket.js";
import notificationService from "./notificationService.js";

async function openPrivateConversation(userId1: number, userId2: number) {
    const friendship = await friendshipRepositories.findBetweenUsers(userId1, userId2);

    if (!friendship || friendship.status !== 'accepted') {
        throw new Error("Users are not friends");
    }
    
    const conversation = await conversationRepositories.findPrivateConversation(userId1, userId2);

    if (!conversation) {
        const conversationId = await conversationRepositories.createPrivateConversation(userId1, userId2);

        return conversationId;
    }

    return conversation.id;
}

async function getMessages(conversationId: number, userId: number) {
    return await conversationRepositories.findMessages(conversationId, userId);
}

async function createMessage(conversationId: number, userId: number, content: string) {
    const conversationUser = await conversationRepositories.findConversationUserWithPushToken(conversationId, userId);

    if (!conversationUser) {
        throw new Error("Forbidden");
    }

    const friendship = await friendshipRepositories.findBetweenUsers(userId, conversationUser.id);

    if (!friendship || friendship.status !== 'accepted') {
        throw new Error("Users are not friends");
    }
    
    const message = await conversationRepositories.createMessage(conversationId, userId, content);

    const io = getIO();

    io.to(`conversation:${conversationId}`)
        .emit("new_message", message);

    if (conversationUser.push_token) {
        try {
            await notificationService.sendNotification(conversationUser.push_token, "Nuovo messaggio", message.content);

        } catch (err) {
            console.error("Errore invio notifica:", err);
        }
    }

    return message;
}

async function getConversationUser(conversationId: number, userId: number) {
    return await conversationRepositories.findConversationUser(conversationId, userId);
}

export default {
    openPrivateConversation,
    getMessages,
    createMessage,
    getConversationUser
}