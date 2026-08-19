import { Server } from "socket.io";

let io: Server;

export function initSocket(server: Server) {
    io = server;

    io.on("connection", (socket) => {
        console.log("Client connesso:", socket.id);

        socket.on("join_conversation", (conversationId) => {
            socket.join(`conversation:${conversationId}`);

            console.log(`Socket ${socket.id} entrato nella conversazione ${conversationId}`);
        });
    });
}

export function getIO() {
    return io;
}