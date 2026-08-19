import pool from "../database/database.js";

async function findByEmail(email: string) {
    const result = await pool.query(`
        SELECT *
        FROM pending_registration
        WHERE email = $1 
        `,
        [email]
    )

    return result.rows[0] ?? null;
}

async function createPendingRegistration(username: string, email: string, passwordHash: string, publicKey: string, verificationHashCode: string, expiresAt: Date) {
    const result = await pool.query(`
        INSERT INTO pending_registration 
        (username, email, hash_password, public_key, verification_code_hash, expires_at)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, username, email, public_key, verification_code_hash, expires_at
        `,
        [username, email, passwordHash, publicKey, verificationHashCode, expiresAt]
    );

    return result.rows[0] ?? null;
}

async function deleteById(id: number) {
    await pool.query(`
        DELETE FROM pending_registration
        WHERE id = $1
        `,
        [id]
    );
}

export default {
    findByEmail,
    createPendingRegistration,
    deleteById
}