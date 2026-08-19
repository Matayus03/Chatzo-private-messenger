import pool from "../database/database.js";

async function findByEmail(email: string) {
    const result = await pool.query(`
        SELECT *
        FROM users
        WHERE email = $1
        `,
        [email]
    );

    return result.rows[0] ?? null;
}

async function createUser(username: string, email: string, passwordHash: string, publicKey: string) {
    const result = await pool.query(`
        INSERT INTO users (username, email, hash_password, public_key)
        VALUES ($1, $2, $3, $4)
        RETURNING id, username, email, public_key;
        `,
        [username, email, passwordHash, publicKey]
    );

    return result.rows[0] ?? null;
}

async function findAllUsers() {
    const result = await pool.query(`
        SELECT id, username
        FROM users    
        `,
    )

    return result.rows;
}

async function findById(userId: number) {
    const result =  await pool.query(`
        SELECT id
        FROM users
        WHERE id = $1    
        `,
        [userId]
    );

    return result.rows[0] ?? null;
}

async function searchByUsername(username: string, userId: number) {
    const result = await pool.query(`
        SELECT users.id, users.username, friendships.status, friendships.requester_id
        FROM users
        LEFT JOIN friendships
            ON (
                (friendships.requester_id = $2 AND friendships.receiver_id = users.id)
                OR
                (friendships.requester_id = users.id AND friendships.receiver_id = $2)
            )
        WHERE users.username ILIKE $1
        `,
        [`${username}%`, userId]
    );

    return result.rows;
}

async function findRandomUsers(userId: number) {
    const result = await pool.query(`
        SELECT
            users.id,
            users.username,
            friendships.status,
            friendships.requester_id
        FROM users
        LEFT JOIN friendships
            ON (
                (friendships.requester_id = $1 AND friendships.receiver_id = users.id)
                OR
                (friendships.requester_id = users.id AND friendships.receiver_id = $1)
            )
        WHERE users.id != $1
        ORDER BY RANDOM()
        LIMIT 6    
        `,
        [userId]
    );

    return result.rows;
}

async function updatePushToken(userId: number, pushToken: string) {
    const result = await pool.query(`
        UPDATE users
        SET push_token = $1
        WHERE id = $2;    
        `,
        [pushToken, userId]
    );

}

export default {
    findByEmail,
    createUser,
    findAllUsers,
    findById,
    searchByUsername,
    findRandomUsers,
    updatePushToken
}