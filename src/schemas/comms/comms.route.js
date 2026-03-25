// realtime/schemas/messaging.schemas.js

export const sendMessageSchema = {
    type: "object",
    required: ["conversation_id", "message_content"],
    properties: {
        conversation_id: { type: "string" },
        message_content: { type: "string" },
        message_type: { 
            type: "string", 
            enum: ["text", "image", "video", "file"] 
        }
    }
};

export const newMessageResponseSchema = {
    type: "object",
    properties: {
        _id: { type: "string" },
        conversation_id: { type: "string" },
        sender_id: { type: "string" },
        message_content: { type: "string" },
        message_type: { type: "string" },
        sent_at: { type: "string", format: "date-time" }
    }
};