import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { joinConversation, sendMessage } from "../../controllers/comms/comm.js";

const JWT_SECRET = process.env.JWT_SECRET;

export const initRealtimeComm = (server, app) => {
    const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS || "")
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);

    const io = new Server(server, {
        cors: {
            origin: process.env.NODE_ENV === "production" ? allowedOrigins : "*",
            credentials: true
        }
    });

    // ===================== Auth Middleware =====================
    io.use((socket, next) => {
        const token = socket.handshake.auth.token;

        if (!token) {
            return next(new Error("Authentication error: No token"));
        }

        jwt.verify(token, JWT_SECRET, (err, decoded) => {
            if (err) return next(new Error("Authentication error: Invalid token"));

            socket.user_id = decoded.user_id;
            next();
        });
    });

    // ===================== Connection =====================
    io.on("connection", (socket) => {
        app.log.info(`Realtime: User connected ${socket.user_id}`);

        // Join Conversation
        socket.on("join_conversation", (conversation_id) =>
            joinConversation(socket, io, app, conversation_id)
        );

        // Send Message
        socket.on("send_message", (data) =>
            sendMessage(socket, io, app, data)
        );

        socket.on("disconnect", () => {
            app.log.info(`User ${socket.user_id} disconnected`);
        });
    });

    return io;
};