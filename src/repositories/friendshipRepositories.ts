import pool from "../database/database.js";

async function findBetweenUsers(userId: number, otherUserId: number) {
    const result = await pool.query(`
        SELECT requester_id, receiver_id, status
        FROM friendships
        WHERE (requester_id = $1 AND receiver_id = $2)
        OR (requester_id = $2 AND receiver_id = $1)     
        `,
        [userId, otherUserId]
    );

    return result.rows[0] ?? null;
}

async function createFriendship(requesterId: number, receiverId: number) {
    const result = await pool.query(`
        INSERT INTO friendships (requester_id, receiver_id)
        VALUES ($1, $2)
        RETURNING requester_id, receiver_id, status, created_at
        `,
        [requesterId, receiverId]
    );

    return result.rows[0];
}

async function acceptFriendship(requesterId: number, receiverId: number) {
    const result = await pool.query(`
        UPDATE friendships
        SET status = 'accepted'
        WHERE requester_id = $1
        AND receiver_id = $2    
        RETURNING requester_id, receiver_id, status, created_at
        `,
        [requesterId, receiverId]
    );

    return result.rows[0] ?? null;
}

async function updateFriendshipStatus(requesterId: number, receiverId: number, status: string) {
    const result = await pool.query(`
        UPDATE friendships
        SET status = $3
        WHERE requester_id = $1
        AND receiver_id = $2
        RETURNING requester_id, receiver_id, status, created_at    
        `,
        [requesterId, receiverId, status]
    );

    return result.rows[0] ?? null;
}

async function findPendingRequests(userId: number) {
    const result = await pool.query(`
        SELECT
            friendships.requester_id,
            friendships.receiver_id,
            friendships.status,
            friendships.created_at,
            users.username
        FROM friendships
        JOIN users
        ON friendships.requester_id = users.id
        WHERE friendships.receiver_id = $1
        AND friendships.status = 'pending'
        `,
        [userId]
    );

    return result.rows;
}

async function rejectFriendship(requesterId: number, receiverId: number) {
    const result = await pool.query(`
        UPDATE friendships
        SET status = 'rejected'
        WHERE requester_id = $1
        AND receiver_id = $2
        AND status = 'pending'
        RETURNING requester_id, receiver_id, status, created_at    
        `,
        [requesterId, receiverId]
    );

    return result.rows[0] ?? null;
}

async function findFriends(userId: number) {
    const result = await pool.query(`
        SELECT
            CASE
                WHEN f.requester_id = $1
                THEN f.receiver_id
                ELSE f.requester_id
            END AS user_id,

            u.username,

            c.id AS conversation_id,

            m.content AS last_message,

            m.created_at AS last_message_created_at

        FROM friendships f

        JOIN users u
            ON u.id = CASE
                WHEN f.requester_id = $1
                THEN f.receiver_id
                ELSE f.requester_id
            END

        LEFT JOIN conversations c
            ON c.id = (
                SELECT c2.id
                FROM conversations c2

                JOIN conversation_members cm1
                    ON cm1.conversation_id = c2.id

                JOIN conversation_members cm2
                    ON cm2.conversation_id = c2.id

                WHERE c2.type = 'private'

                AND cm1.user_id = $1

                AND cm2.user_id = CASE
                    WHEN f.requester_id = $1
                    THEN f.receiver_id
                    ELSE f.requester_id
                END

                LIMIT 1
            )

        LEFT JOIN messages m
            ON m.id = (
                SELECT m2.id
                FROM messages m2
                WHERE m2.conversation_id = c.id
                ORDER BY m2.created_at DESC
                LIMIT 1
            )

        WHERE (
            f.requester_id = $1
            OR f.receiver_id = $1
        )

        AND f.status = 'accepted'

        ORDER BY m.created_at DESC NULLS LAST
    `,
    [userId]);

    return result.rows;
}

async function removeFriendship(userId: number, otherUserId: number) {
    const result = await pool.query(`
        UPDATE friendships
        SET status = 'rejected'
        WHERE (
            (requester_id = $1 AND receiver_id = $2)
            OR (requester_id = $2 AND receiver_id = $1)
        )
        AND status = 'accepted'
        RETURNING requester_id, receiver_id, status, created_at
        `,
        [userId, otherUserId]
    );

    return result.rows[0] ?? null;
}

export default {
    findBetweenUsers,
    createFriendship,
    acceptFriendship,
    updateFriendshipStatus,
    findPendingRequests,
    rejectFriendship,
    findFriends,
    removeFriendship
}