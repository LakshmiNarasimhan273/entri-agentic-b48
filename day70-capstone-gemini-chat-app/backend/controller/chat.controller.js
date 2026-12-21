import chatModel from "../model/chat.model.js";
import ai from "../config/gemini.config.js";

// GET - Getting the previous chat history
export const getChat = async (req, res) => {
    try{
        const chats = await chatModel.find().sort({ createdAt: 1 });
        res.status(200).json(chats);
    }catch(err){
        res.status(500).json({message: "Failed to fetch the previous chat"});
    }
}

// POST - Send question to Gemini
export const sendMessage = async (req, res) => {
    try{
        const {question} = req.body;
        const lastChat = await chatModel.findOne().sort({createdAt: -1});

        // send question to Gemini
        const response = await ai.interactions.create({
            model: "gemini-3.8-flash",
            input: question,
            previous_interaction_id: lastChat?.interactionId
        });

        const newChat = new chatModel({
            role: "user",
            question: question,
            aiResponse: response.output_text,
            interactionId: response.id
        });
        await newChat.save();
        res.status(200).json(newChat);
    }catch(err){
        console.log(err);
        res.status(500).json({message: "Something went wrong"});
    }
}
