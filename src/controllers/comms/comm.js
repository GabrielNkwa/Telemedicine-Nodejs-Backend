import Message from '../../models/msgAndComs/messages.model.js';
import Conversation from '../../models/msgAndComs/conversations.model.js';
import ConversationParticipant from '../../models/msgAndComs/conversationsParts.model.js';
import Notification from '../../models/msgAndComs/notifications.model.js';

// ===================== Join Conversation =====================
export const joinConversation = async (socket, io, app, conversation_id) => {
    try {
        const isParticipant = await ConversationParticipant.findOne({
            conversation_id,
            user_id: socket.user_id
        });

        if (!isParticipant) {
            return socket.emit('error', { message: "Access denied to this conversation" });
        }

        socket.join(conversation_id);

        app.log.info(`User ${socket.user_id} joined room ${conversation_id}`);

        socket.emit('joined_conversation', {
            success: true,
            conversation_id
        });

    } catch (err) {
        app.log.error(err);
        socket.emit('error', { message: "Failed to join conversation" });
    }
};

// ===================== Send Message =====================
export const sendMessage = async (socket, io, app, data = {}) => {
    const { conversation_id, message_content, message_type } = data;

    const trimmedContent = typeof message_content === "string" ? message_content.trim() : "";
    if (!conversation_id || !trimmedContent) {
        return socket.emit('error', { message: "conversation_id and message_content are required" });
    }

    try {
        // 1. Save message
        const newMessage = await Message.create({
            conversation_id,
            sender_id: socket.user_id,
            message_content: trimmedContent,
            message_type: message_type || "text",
            sent_at: new Date()
        });

        // 2. Update conversation
        await Conversation.updateOne(
            { _id: conversation_id },
            { last_message_at: new Date() }
        );

        // 3. Emit message
        io.to(conversation_id).emit('new_message', newMessage);

        // 4. Notify other participants
        const participants = await ConversationParticipant.find({
            conversation_id,
            user_id: { $ne: socket.user_id }
        });

        await Promise.all(
            participants.map(p =>
                Notification.create({
                    user_id: p.user_id,
                    notification_type: "message",
                    title: "New Message",
                    content: trimmedContent.substring(0, 100),
                    related_entity_id: newMessage._id,
                    related_entity_type: "Message",
                    priority: "medium"
                })
            )
        );

    } catch (err) {
        app.log.error(err);
        socket.emit('error', { message: "Message delivery failed" });
    }
};