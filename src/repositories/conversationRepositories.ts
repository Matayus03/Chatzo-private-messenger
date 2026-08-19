import pool from "../database/database.js";

async function findPrivateConversation(userId1: number, userId2: number) {
    const result = await pool.query(`
        SELECT c.id
        FROM conversations c
        JOIN conversation_members cm
        ON c.id = cm.conversation_id
        WHERE c.type = 'private'
        AND cm.user_id IN ($1, $2)
        GROUP BY c.id
        HAVING COUNT(DISTINCT cm.user_id) = 2 
        `,
        [userId1, userId2]
    );

    return result.rows[0] ?? null;
}

async function createPrivateConversation(userId1: number, userId2: number) {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const conversationResult = await client.query(`
            INSERT INTO conversations (type, name, owner_id)
            VALUES ($1, $2, $3)
            RETURNING id
            `,
            ['private', null, null]
        );

        const conversationId = conversationResult.rows[0].id;

        await client.query(`
            INSERT INTO conversation_members (conversation_id, user_id)
            VALUES ($1, $2)
            `,
            [conversationId, userId1]
        );

        await client.query(`
            INSERT INTO conversation_members (conversation_id, user_id)
            VALUES ($1, $2)    
            `,
            [conversationId, userId2]
        );

        await client.query("COMMIT");

        return conversationId;

    } catch (err) {
        await client.query("ROLLBACK");
        throw err;

    } finally {
        client.release();
    }
}

async function findMessages(conversationId: number, userId: number) {
    const result = await pool.query(`
        SELECT  m.id, m.content, m.sender_id, m.created_at
        FROM messages m
        JOIN conversation_members cm
        ON m.conversation_id = cm.conversation_id
        WHERE m.conversation_id = $1
        AND cm.user_id = $2
        ORDER BY m.created_at ASC
        `,
        [conversationId, userId]
    );

    return result.rows;
}

async function createMessage(conversationId: number, userId: number, content: string) {
    const memberResult = await pool.query(`
        SELECT 1
        FROM conversation_members
        WHERE conversation_id = $1
        AND user_id = $2
        `,
        [conversationId, userId]
    );

    if (memberResult.rows.length === 0) {
        throw new Error("Forbidden");
    }
    
    const result = await pool.query(`
        INSERT INTO messages (conversation_id, sender_id, content)
        VALUES ($1, $2, $3)
        RETURNING id, conversation_id, sender_id, content, created_at
        `,
        [conversationId, userId, content]
    );

    return result.rows[0];
}

async function findConversationUser(conversationId: number, userId: number) {
    const result = await pool.query(`
        SELECT u.id, u.username
        FROM conversation_members cm
        JOIN users u
        ON cm.user_id = u.id
        WHERE cm.conversation_id = $1
        AND cm.user_id != $2
        `,
        [conversationId, userId]
    );

    return result.rows[0] ?? null;
}

async function findConversationUserWithPushToken(conversationId: number, userId: number) {
    const result = await pool.query(`
        SELECT u.id, u.username, u.push_token
        FROM conversation_members cm
        JOIN users u
        ON cm.user_id = u.id
        WHERE cm.conversation_id = $1
        AND cm.user_id != $2    
        `,
        [conversationId, userId]
    );

    return result.rows[0] ?? null;
}

export default {
    findPrivateConversation,
    createPrivateConversation,
    findMessages,
    createMessage,
    findConversationUser,
    findConversationUserWithPushToken
}