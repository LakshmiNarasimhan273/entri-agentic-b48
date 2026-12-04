const express = require("express");
require("dotenv").config();
const fs = require("fs/promises");
const { ChatGroq } = require("@langchain/groq");
const { Embeddings } = require("@langchain/core/embeddings");
const { MemoryVectorStore } = require("@langchain/classic/vectorstores/memory");
const { RecursiveCharacterTextSplitter } = require("@langchain/textsplitters");
const { pipeline } = require("@huggingface/transformers");

const app = express();
app.use(express.json());

const model = new ChatGroq({
  model: "openai/gpt-oss-20b",
  apiKey: process.env.GROQ_API_KEY,
});

let retriever;
let embeddingModel;

// Create embeddings locally
class LocalEmbeddings extends Embeddings {
  async embedDocuments(texts) {
    const output = await embeddingModel(texts, {
      pooling: "mean",
      normalize: true,
    });

    return output.tolist();
  }

  async embedQuery(text) {
    const result = await this.embedDocuments([text]);
    return result[0];
  }
}

const embeddings = new LocalEmbeddings();

// Prepare the document for RAG
async function setupRAG() {
  console.log("Loading document...");

  const text = await fs.readFile(
    "./documents/express-notes.txt",
    "utf-8"
  );

  // Split the document into chunks
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 300,
    chunkOverlap: 30,
  });

  const chunks = await splitter.createDocuments([text]);

  // Load the local embedding model
  console.log("Loading embedding model...");

  embeddingModel = await pipeline(
    "feature-extraction",
    "Xenova/all-MiniLM-L6-v2"
  );

  // Store document chunks and their embeddings
  const vectorStore = await MemoryVectorStore.fromDocuments(
    chunks,
    embeddings
  );

  retriever = vectorStore.asRetriever(2);

  console.log("RAG is ready!");
}

// Ask questions about the document
app.post("/ask", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        error: "Please provide a question",
      });
    }

    // Retrieve relevant chunks
    const documents = await retriever.invoke(question);

    const context = documents
      .map((doc) => doc.pageContent)
      .join("\n");

    // Generate an answer using Groq
    const result = await model.invoke([
      {
        role: "system",
        content:
          "Answer using only the supplied document context. " +
          'If the answer is missing, say "The information is not available in the document."',
      },
      {
        role: "user",
        content: `Context:\n${context}\n\nQuestion: ${question}`,
      },
    ]);

    res.json({
      question,
      answer: result.content,
      retrievedChunks: documents.map((doc) => doc.pageContent),
    });
  } catch (error) {
    console.error("RAG Error:", error);

    res.status(500).json({
      error: "Failed to answer the question",
    });
  }
});

// Start the server after indexing the document
async function startServer() {
  try {
    await setupRAG();

    app.listen(process.env.PORT || 3000, () => {
      console.log("Server is running");
    });
  } catch (error) {
    console.error("Startup error:", error);
    process.exit(1);
  }
}

startServer();