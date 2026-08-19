import friendshipRepositories from "../repositories/friendshipRepositories.js";
import userRepositories from "../repositories/userRepositories.js";

async function sendFriendRequest(userId: number, otherUserId: number) {
    if (userId === otherUserId) {
        throw new Error("Invalid request");
    }
    
    const otherUser = await userRepositories.findById(otherUserId);

    if (!otherUser) {
        throw new Error("User id not found");
    }

    const existingRelation = await friendshipRepositories.findBetweenUsers(userId, otherUserId);

    if (existingRelation) {
        if (existingRelation.status === 'accepted') {
            throw new Error("Users are already friends");
        }

        if (existingRelation.status === 'pending') {
            if (existingRelation.requester_id === userId) {
                throw new Error("Friend request already sent");
            }

            if (existingRelation.requester_id === otherUserId) {
                const friendship = await friendshipRepositories.acceptFriendship(existingRelation.requester_id, existingRelation.receiver_id);

                return friendship;
            }
        }

        if (existingRelation.status === 'rejected') {
            const friendship = await friendshipRepositories.updateFriendshipStatus(existingRelation.requester_id, existingRelation.receiver_id, 'pending');

            return friendship;
        }
    }

    const friendship = await friendshipRepositories.createFriendship(userId, otherUserId);

    return friendship;

}

async function getPendingRequests(userId: number) {
    return await friendshipRepositories.findPendingRequests(userId);
}

async function rejectFriendship(userId: number, requesterId: number) {
    const existingRelation = await friendshipRepositories.findBetweenUsers(userId, requesterId);

    if (!existingRelation) {
        throw new Error("Friend request not found");
    }

    if (existingRelation.status !== 'pending') {
        throw new Error("Invalid friend request");
    }

    if (existingRelation.receiver_id !== userId) {
        throw new Error("Invalid friend request");
    }

    const friendship = await friendshipRepositories.rejectFriendship(existingRelation.requester_id, existingRelation.receiver_id);

    return friendship;
}

async function getFriends(userId: number) {
    return await friendshipRepositories.findFriends(userId);
}

async function removeFriendship(userId: number, otherUserId: number) {
    if (userId === otherUserId) {
        throw new Error("Invalid request");
    }

    const existingRelation = await friendshipRepositories.findBetweenUsers(userId, otherUserId);

    if (!existingRelation) {
        throw new Error("Relation not found");
    }

    if (existingRelation.status !== 'accepted') {
        throw new Error("Invalid request");
    }

    const friendship = await friendshipRepositories.removeFriendship(userId, otherUserId);

    return friendship;
    
}

async function acceptFriendship(userId: number, requesterId: number) {
    const existingRelation = await friendshipRepositories.findBetweenUsers(userId, requesterId);

    if (!existingRelation) {
        throw new Error("Friend request not found");
    }

    if (existingRelation.status !== 'pending') {
        throw new Error("Invalid friend request");
    }

    if (existingRelation.receiver_id !== userId) {
        throw new Error("Invalid friend request");
    }

    const friendship = await friendshipRepositories.acceptFriendship(existingRelation.requester_id, existingRelation.receiver_id);

    return friendship;
    
}

export default {
    sendFriendRequest,
    getPendingRequests,
    rejectFriendship,
    getFriends,
    removeFriendship,
    acceptFriendship
}