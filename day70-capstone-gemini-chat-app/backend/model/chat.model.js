import mongoose from "mongoose";

const chatSchema = new mongoose.Schema({
    role: {
        type: String,
        default: "user"
    },
    question: {
        type: String,
        required: true
    },
    aiResponse: {
        type: String,
        required: true
    },
    interactionId: {
        type: String
    }
}, {
    timestamps: true
});

const Chat = mongoose.model("chat", chatSchema);

export default Chat;