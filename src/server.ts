import express from "express";
import cors from "cors";
import "dotenv/config";
import pool from "./database/database.js";
import authRouter from "./routes/authRoute.js";
import userRouter from "./routes/userRoute.js";
import conversationRouter from "./routes/conversationRoute.js";
import friendshipRouter from "./routes/friendshipRoute.js";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { initSocket } from "./socket/socket.js";

const port = Number(process.env.PORT) || 3000;

const app = express();

app.use(cors());
app.use(express.json());

const httpServer = createServer(app);

const io = new Server(httpServer, {
    cors: {
        origin: "*"
    }
});

initSocket(io);

async function testDB() {
    await pool.query(`
        SELECT 1
        `
    );
}


app.get("/", (req, res) => {
    res.json({
        message: "Private Messenger API"
    });
});

app.use("/auth", authRouter);

app.use("/users", userRouter);

app.use("/conversations", conversationRouter);

app.use("/friendships", friendshipRouter);

async function start() {
    try {
        await testDB();

        httpServer.listen(port, () => {
            console.log(`Server in ascolto sulla porta ${port}`);
        });
    } catch (err) {
        console.error(err);
        console.log("Database not connected");
    }
}

import net from "node:net";

const socket = net.createConnection({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT)
});

socket.on("connect", () => {
    console.log("SMTP TCP CONNECTION OK");
    socket.destroy();
});

socket.on("error", (err) => {
    console.error("SMTP TCP CONNECTION ERROR:", err);
});

socket.setTimeout(10000, () => {
    console.error("SMTP TCP CONNECTION TIMEOUT");
    socket.destroy();
});

start();