import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import Message from '../../models/msgAndComs/messages.model.js'; // [cite: 23]
import Conversation from '../../models/msgAndComs/conversations.model.js'; // [cite: 8]
import ConversationParticipant from '../../models/msgAndComs/conversationsParts.model.js'; // [cite: 14]
import Notification from '../../models/msgAndComs/notifications.model.js'; // [cite: 32]

const JWT_SECRET = process.env.JWT_SECRET;

export const initRealtimeComm = (server, app) => {
    const io = new Server(server, {
        cors: { origin: "*" } 
    });

    // Authentication Middleware
    io.use((socket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) return next(new Error("Authentication error: No token"));

        jwt.verify(token, JWT_SECRET, (err, decoded) => {
            if (err) return next(new Error("Authentication error: Invalid token"));
            socket.user_id = decoded.user_id;
            next();
        });
    });

    io.on('connection', (socket) => {
        app.log.info(`Realtime: User connected ${socket.user_id}`);

        // Join Conversation Room
        socket.on('join_conversation', async (conversation_id) => {
            // Optional: Verify if socket.user_id is a participant in this conversation 
            const isParticipant = await ConversationParticipant.findOne({ 
                conversation_id, 
                user_id: socket.user_id 
            });

            if (isParticipant) {
                socket.join(conversation_id);
                app.log.info(`User ${socket.user_id} joined room ${conversation_id}`);
            } else {
                socket.emit('error', { message: "Access denied to this conversation" });
            }
        });

        // Handle Messaging [cite: 16, 17, 21]
        socket.on('send_message', async (data) => {
            const { conversation_id, message_content, message_type } = data;

            try {
                // 1. Persist message to DB [cite: 16, 17, 21]
                const newMessage = await Message.create({
                    conversation_id,
                    sender_id: socket.user_id,
                    message_content,
                    message_type: message_type || "text",
                    sent_at: new Date()
                });

                // 2. Update conversation metadata [cite: 5, 8]
                await Conversation.updateOne(
                    { _id: conversation_id },
                    { last_message_at: new Date() }
                );

                // 3. Emit to room participants
                io.to(conversation_id).emit('new_message', newMessage);

                // 4. Trigger Notifications for others [cite: 25, 26, 27, 29]
                const participants = await ConversationParticipant.find({ 
                    conversation_id, 
                    user_id: { $ne: socket.user_id } 
                });

                const notificationPromises = participants.map(p => 
                    Notification.create({
                        user_id: p.user_id,
                        notification_type: "message",
                        title: "New Health Update",
                        content: message_content.substring(0, 100),
                        related_entity_id: newMessage._id,
                        related_entity_type: "Message",
                        priority: "medium"
                    })
                );
                await Promise.all(notificationPromises);

            } catch (err) {
                app.log.error(err);
                socket.emit('error', { message: "Message delivery failed" });
            }
        });

        socket.on('disconnect', () => {
            app.log.info('User disconnected from realtime service');
        });
    });

    return io;
};