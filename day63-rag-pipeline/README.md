# 🚀 Build Your Own RAG Application Using Node.js, LangChain, Hugging Face & Groq

## 1. Introduction

In this practical, we are going to build a simple **Retrieval-Augmented Generation (RAG)** application using Node.js.

Our application allows users to ask questions about a specific document. Instead of asking an AI model to answer using only its existing knowledge, we retrieve relevant information from our document and provide it to the AI model as context.

The AI then generates an answer based on the retrieved information.

### What are we building?

We are building a document-based question-answering system.

For this practical:
- Our document contains Express.js notes.
- We convert the document into smaller chunks.
- We generate embeddings for those chunks.
- We store the embeddings in a vector store.
- When a user asks a question, we retrieve relevant chunks.
- We send the retrieved content to Groq.
- Groq generates an answer using the provided context.

### Technologies and libraries used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Creates our backend API |
| LangChain.js | Connects the different RAG components |
| Groq | Generates AI responses |
| Hugging Face Transformers.js | Generates embeddings locally |
| MemoryVectorStore | Stores and searches document embeddings |
| dotenv | Manages environment variables |
| fs/promises | Reads the document file |

---

## 2. Understanding the RAG Architecture

Before writing the code, let's understand how our application works.

### RAG has three important stages

**1. Retrieval**

The application searches the document for information relevant to the user's question.

**2. Augmentation**

The retrieved information is added to the prompt as context.

**3. Generation**

The AI model uses the question and retrieved context to generate an answer.

### Our application's workflow

```text
          DOCUMENT
              |
              v
       Read Document
              |
              v
       Split into Chunks
              |
              v
       Generate Embeddings
              |
              v
       Store in Vector Store
              |
              v
        RAG SYSTEM READY
              |
              |
       USER ASKS QUESTION
              |
              v
       Generate Query Embedding
              |
              v
       Retrieve Relevant Chunks
              |
              v
       Prepare Context + Question
              |
              v
       Send to Groq AI Model
              |
              v
       Generate Final Answer
              |
              v
       Return JSON Response
```

**Important:** The document-processing steps happen when the server starts. The question-answering steps happen whenever a user calls the `/ask` API.

---

## 3. Project Installation and Setup

### Step 1: Install Node.js

First, install Node.js on your system.

Download it from:

https://nodejs.org/

Verify the installation using:

```bash
node -v
npm -v
```

These commands display the installed Node.js and npm versions.

### Step 2: Create a project folder

Create a new folder for our application.

```bash
mkdir learning-rag-system
cd learning-rag-system
```

Initialize a Node.js project:

```bash
npm init -y
```

This creates a `package.json` file.

**What is package.json?**

It is the configuration file of a Node.js project. It contains information such as:
- Project name
- Project version
- Installed dependencies
- Application scripts
- Project configuration

### Step 3: Install the required dependencies

Run the following command:

```bash
npm install express dotenv @langchain/core @langchain/groq @langchain/classic @langchain/textsplitters @huggingface/transformers
```

Let's understand each dependency.

| Package | Explanation |
|---|---|
| express | Creates our backend server and API endpoints |
| dotenv | Loads environment variables from the `.env` file |
| @langchain/core | Provides core LangChain classes and interfaces |
| @langchain/groq | Integrates Groq models with LangChain |
| @langchain/classic | Provides the in-memory vector store used in this practical |
| @langchain/textsplitters | Splits large documents into smaller chunks |
| @huggingface/transformers | Runs the embedding model locally |

### Step 4: Configure CommonJS

Our practical uses `require()` to import modules.

Make sure your `package.json` does not contain:

```json
"type": "module"
```

If it does, remove that property so Node.js uses CommonJS by default.

Add the following start script inside `package.json`:

```json
"scripts": {
  "start": "node main.js"
}
```

### Step 5: Create a Groq API key

We need an AI model to generate answers.

For this practical, we are using Groq.

1. Visit https://console.groq.com/
2. Create an account or sign in.
3. Navigate to the API Keys section.
4. Generate a new API key.
5. Copy the key and keep it secure.

**Why are we using Groq?**

Groq provides API access to supported language models. We use it in this project to generate answers from the context retrieved from our document.

Our configured model is:

```javascript
model: "openai/gpt-oss-20b"
```

Model availability and usage limits may change, so check the Groq console if the model is unavailable.

### Step 6: Create the environment file

Inside the project root, create a file named `.env`.

Add:

```env
GROQ_API_KEY=your_groq_api_key_here
PORT=3000
```

Replace `your_groq_api_key_here` with your actual API key.

**Why do we use dotenv?**

We should not directly hardcode API keys inside our source code.

The dotenv package reads the values from `.env` and makes them available through `process.env`.

Our code:

```javascript
require("dotenv").config();
```

Here:
- `require("dotenv")` imports the dotenv package.
- `.config()` loads the environment variables.
- `process.env.GROQ_API_KEY` accesses the API key.

**Security reminder:** Never upload your real `.env` file to GitHub. Add `.env` to `.gitignore`.

---

## 4. Prepare the Document

Create a folder named `documents`.

Inside it, create:

```text
express-notes.txt
```

Add the following content:

```text
Express.js is a web framework for Node.js.

Middleware functions can access the request and response
objects and the next middleware function.

The express.json() middleware parses incoming JSON
request bodies.

GET is used to retrieve data.
POST is used to create data.
PUT is used to update data.
DELETE is used to delete data.
```

This is the document our RAG system will use to answer questions.

**Why do we need a document?**

A RAG system needs an external knowledge source. The document acts as the knowledge base for our practical.

The AI model does not automatically know which information is in this file. We must retrieve the relevant information and provide it to the model.

---

## 5. Understand Embeddings

Before implementing the pipeline, let's understand embeddings.

An embedding is a numerical representation of text.

For example, consider these two sentences:

- "Express is a Node.js framework."
- "Express helps us build Node.js applications."

Although the words are different, their meanings are related.

An embedding model converts text into numerical vectors. These vectors allow us to compare the semantic similarity between different pieces of text.

### Why do we need embeddings in RAG?

Imagine our document contains 100 paragraphs.

A user asks:

"What is Express used for?"

Instead of sending the entire document to the AI model, we convert the document chunks and the user's question into embeddings.

We then search for the most relevant chunks using vector similarity.

This helps us retrieve information based on meaning rather than only exact keyword matches.

### Embedding model used

We are using:

```text
Xenova/all-MiniLM-L6-v2
```

This model runs locally through Hugging Face Transformers.js.

**Important:** The model files are downloaded when the application first loads the model. After that, inference happens locally on your machine. You still need internet connectivity for the Groq API calls.

---

## 6. Create the Main Application

Create a file named:

```text
main.js
```

Our application will contain the following stages:

1. Import required packages.
2. Initialize Express.
3. Configure the Groq model.
4. Create a local embedding class.
5. Read and split the document.
6. Generate embeddings and store them.
7. Create the `/ask` endpoint.
8. Start the server after RAG initialization.

### Step 1: Import the required packages

```javascript
const express = require("express");
require("dotenv").config();

const fs = require("fs/promises");

const { ChatGroq } = require("@langchain/groq");

const { Embeddings } = require("@langchain/core/embeddings");

const { MemoryVectorStore } = require("@langchain/classic/vectorstores/memory");

const { RecursiveCharacterTextSplitter } = require("@langchain/textsplitters");

const { pipeline } = require("@huggingface/transformers");
```

Let's understand the important imports.

**1. express**

Used to create our backend server and define API routes.

**2. fs/promises**

Node.js provides the File System module to work with files.

We are importing its promise-based version because we want to use `async/await` while reading our document.

**3. ChatGroq**

This is a LangChain integration that allows us to communicate with Groq language models.

**4. Embeddings**

This is a base class provided by LangChain. We extend it to create our own embedding implementation.

**5. MemoryVectorStore**

Stores document chunks and their embeddings in memory. It also allows us to retrieve relevant chunks using similarity search.

**6. RecursiveCharacterTextSplitter**

Splits large text into smaller chunks while attempting to preserve meaningful text boundaries.

**7. pipeline**

This function from Hugging Face Transformers.js loads a machine-learning pipeline.

We use the `feature-extraction` pipeline to generate embeddings.

### Step 2: Initialize Express

```javascript
const app = express();

app.use(express.json());
```

Here, we create an Express application.

**What is express.json()?**

It is built-in Express middleware that parses incoming JSON request bodies.

For example, when we send:

```json
{
  "question": "What is Express?"
}
```

We can access the question through:

```javascript
req.body.question
```

Without JSON parsing middleware, the request body would not be automatically available as a parsed JavaScript object.

### Step 3: Initialize the Groq model

```javascript
const model = new ChatGroq({
  model: "openai/gpt-oss-20b",
  apiKey: process.env.GROQ_API_KEY,
});
```

Here, we initialize our language model.

**Understanding the configuration:**

- `ChatGroq` creates a LangChain-compatible chat model.
- `model` specifies which Groq-supported model we want to use.
- `apiKey` provides the authentication key.

We access the key using:

```javascript
process.env.GROQ_API_KEY
```

This value comes from our `.env` file.

**What is an LLM?**

LLM stands for Large Language Model.

It is an AI model trained to understand and generate human language.

In our application, the LLM is responsible for generating the final answer after receiving the retrieved document context.

### Step 4: Declare global variables

```javascript
let retriever;
let embeddingModel;
```

We declare two variables because we need to access these objects in different parts of our application.

**retriever**

Stores the retriever created from our vector store.

**embeddingModel**

Stores the locally loaded Hugging Face embedding pipeline.

We initialize these variables when the `setupRAG()` function runs.

### Step 5: Create our local embedding class

```javascript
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
```

This is one of the most important sections of our application.

We are creating a custom embedding implementation using a locally running Hugging Face model.

**What is a class?**

A class is a blueprint used to create objects. It can contain methods and properties.

**What is extends?**

The `extends` keyword allows one class to inherit from another class.

Here:

```javascript
class LocalEmbeddings extends Embeddings
```

Our `LocalEmbeddings` class extends LangChain's `Embeddings` class.

We implement two important methods.

**1. embedDocuments(texts)**

This method converts multiple document chunks into embeddings.

```javascript
const output = await embeddingModel(texts, {
  pooling: "mean",
  normalize: true,
});
```

Here, we call the Hugging Face pipeline.

Let's understand the options:

- `pooling: "mean"`: Combines token-level representations into one representation for the input text using mean pooling.
- `normalize: true`: Normalizes the resulting embedding vectors.

Finally:

```javascript
return output.tolist();
```

`tolist()` converts the tensor output into ordinary JavaScript arrays.

These arrays represent our document embeddings.

**2. embedQuery(text)**

This method generates an embedding for the user's question.

```javascript
const result = await this.embedDocuments([text]);

return result[0];
```

We reuse `embedDocuments()` instead of writing the same embedding logic again.

Why `[text]`?

Because `embedDocuments()` expects an array of texts. We wrap the single question inside an array.

Why `result[0]`?

Because we only need the embedding corresponding to our one question.

**Important difference:**

| Method | Purpose |
|---|---|
| embedDocuments() | Generates embeddings for document chunks |
| embedQuery() | Generates an embedding for the user's question |

### Step 6: Create the embedding object

```javascript
const embeddings = new LocalEmbeddings();
```

Here, we create an object from our custom class.

This object will be passed to the vector store so it knows how to generate embeddings for documents and queries.

---

## 7. Build the RAG Setup Function

Now we will prepare our document for retrieval.

```javascript
async function setupRAG() {
  console.log("Loading document...");

  const text = await fs.readFile(
    "./documents/express-notes.txt",
    "utf-8"
  );

  // Remaining RAG setup...
}
```

**What is fs.readFile()?**

It is a Node.js file-system function used to read the contents of a file.

Parameters:

- First argument: File path.
- Second argument: Encoding format.

Here, `"utf-8"` ensures that we receive the file contents as a readable string.

We use `await` because reading a file is an asynchronous operation.

### Step 7.1: Split the document into chunks

```javascript
const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 300,
  chunkOverlap: 30,
});

const chunks = await splitter.createDocuments([text]);
```

Why do we split the document?

Imagine a document contains thousands of words. Sending the entire document for every question can be inefficient.

Instead, we divide the document into smaller pieces called chunks.

**What is RecursiveCharacterTextSplitter?**

It is a LangChain text-splitting utility.

It recursively attempts to split text using different separators while respecting the configured chunk size as much as possible.

**Understanding the configuration:**

```javascript
chunkSize: 300
```

This sets the target maximum chunk size to approximately 300 characters.

```javascript
chunkOverlap: 30
```

This keeps approximately 30 characters overlapping between adjacent chunks.

**Why do we need overlap?**

Consider a sentence that gets split between two chunks.

Without overlap, some context around the boundary may be lost.

Overlap helps preserve some surrounding information between consecutive chunks.

**What is createDocuments()?**

```javascript
const chunks = await splitter.createDocuments([text]);
```

This method converts the supplied text into LangChain Document objects.

Each document object contains information such as:
- `pageContent`: The actual text content.
- `metadata`: Additional information about the document.

We pass `[text]` because the method accepts an array of input texts.

### Step 7.2: Load the Hugging Face embedding model

```javascript
embeddingModel = await pipeline(
  "feature-extraction",
  "Xenova/all-MiniLM-L6-v2"
);
```

This is where we load our local embedding model.

**What is pipeline()?**

The `pipeline()` function provides a convenient way to load and use a machine-learning task.

First argument:

```javascript
"feature-extraction"
```

Specifies the task. Here, we use feature extraction to generate numerical representations of text.

Second argument:

```javascript
"Xenova/all-MiniLM-L6-v2"
```

Specifies the pretrained model.

Once loaded, we can call `embeddingModel()` to generate embeddings.

**Important:** The first execution may take some time because the model needs to be downloaded and initialized.

### Step 7.3: Create the vector store

```javascript
const vectorStore = await MemoryVectorStore.fromDocuments(
  chunks,
  embeddings
);
```

Now we have:
- Document chunks.
- An embedding implementation.

We combine them to create our vector store.

**What is MemoryVectorStore?**

It is a LangChain vector store that stores embeddings and their associated documents in application memory.

**What is fromDocuments()?**

It is a static method used to create a vector store from an array of LangChain Document objects.

It takes two important arguments:

1. `chunks`: The document chunks we created.
2. `embeddings`: The embedding implementation used to convert those chunks into vectors.

Internally, the vector store uses our embedding implementation to generate document embeddings.

**Why do we need a vector store?**

A vector store allows us to search for information based on semantic similarity.

Instead of simply searching for exact words, it compares numerical representations of the question and document chunks.

### Step 7.4: Create a retriever

```javascript
retriever = vectorStore.asRetriever(2);
```

A retriever is responsible for finding relevant documents based on a query.

**What is asRetriever()?**

It converts the vector store into a retriever interface.

Here:

```javascript
asRetriever(2)
```

The value `2` tells the retriever to return the two most relevant document chunks.

This means when a user asks a question, we retrieve the top two matching chunks.

### Step 7.5: Confirm the RAG setup

```javascript
console.log("RAG is ready!");
```

At this point, our document has been:
- Read from the file system.
- Split into smaller chunks.
- Converted into embeddings.
- Stored in the vector store.
- Connected to a retriever.

Our RAG system is now ready to answer questions.

---

## 8. Create the Question-Answering API

Now we will create an endpoint that accepts questions from users.

```javascript
app.post("/ask", async (req, res) => {
  try {
    // Question-answering logic
  } catch (error) {
    // Error handling
  }
});
```

We are creating a POST API endpoint.

**Why POST?**

Because the user sends a question in the request body.

Our endpoint:

```text
POST http://localhost:3000/ask
```

### Step 8.1: Extract the question

```javascript
const { question } = req.body;
```

Here, we use object destructuring to extract the `question` property from the request body.

For example:

```json
{
  "question": "What does express.json() do?"
}
```

The extracted value will be:

```javascript
question = "What does express.json() do?"
```

### Step 8.2: Validate the question

```javascript
if (!question || typeof question !== "string" || !question.trim()) {
  return res.status(400).json({
    error: "Please provide a question",
  });
}
```

Let's understand the validation.

**!question**

Checks whether the question is missing or falsy.

**typeof question !== "string"**

Ensures that the question is a string.

**!question.trim()**

The `trim()` method removes whitespace from the beginning and end of a string.

For example:

```javascript
"   Hello World   ".trim();
```

Output:

```text
"Hello World"
```

If the user submits only spaces, `trim()` returns an empty string.

**What is res.status(400)?**

Sets the HTTP response status code to 400, meaning Bad Request.

**What is res.json()?**

Sends a JSON response to the client.

### Step 8.3: Retrieve relevant document chunks

```javascript
const documents = await retriever.invoke(question);
```

This is the retrieval stage of our RAG application.

**What is invoke()?**

`invoke()` is a common LangChain method used to execute a runnable or component with an input.

Here, we pass the user's question to the retriever.

Behind the scenes:
1. The question is converted into an embedding using `embedQuery()`.
2. The vector store compares the question embedding with stored document embeddings.
3. It finds the most relevant chunks.
4. It returns the matching Document objects.

The retrieved documents are stored in the `documents` variable.

### Step 8.4: Extract the retrieved context

```javascript
const context = documents
  .map((doc) => doc.pageContent)
  .join("\n");
```

We now convert the retrieved Document objects into a single string.

Let's understand the JavaScript methods.

**map()**

The `map()` method creates a new array by transforming each element of an existing array.

Here:

```javascript
.map((doc) => doc.pageContent)
```

We extract the text content from every retrieved document.

**pageContent**

A property of LangChain Document objects that contains the actual text.

**join()**

The `join()` method combines array elements into a single string.

Here:

```javascript
.join("\n")
```

We combine the retrieved chunks with newline separators.

Now, our `context` contains the relevant information retrieved from the document.

### Step 8.5: Generate an answer using Groq

```javascript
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
```

This is the generation stage of our RAG application.

We send messages to the Groq model using `model.invoke()`.

**What is model.invoke()?**

It sends the supplied messages to the configured language model and waits for its response.

We provide two messages.

**1. System message**

```javascript
{
  role: "system",
  content: "Answer using only the supplied document context..."
}
```

The system message provides instructions that guide the AI's response.

We tell the model to answer using only the supplied document context.

If the answer is missing, we instruct it to return a predefined message.

**2. User message**

```javascript
{
  role: "user",
  content: `Context:\n${context}\n\nQuestion: ${question}`,
}
```

This message contains:
- The retrieved document context.
- The actual question asked by the user.

**What is a template literal?**

Template literals use backticks (`) and allow us to insert JavaScript expressions using `${}`.

For example:

```javascript
const name = "Learner";

console.log(`Hello ${name}`);
```

Output:

```text
Hello Learner
```

We use this feature to dynamically insert the retrieved context and user's question into the prompt.

### Step 8.6: Return the final response

```javascript
res.json({
  question,
  answer: result.content,
  retrievedChunks: documents.map((doc) => doc.pageContent),
});
```

We send a JSON response containing three properties.

| Property | Purpose |
|---|---|
| question | Original question submitted by the user |
| answer | AI-generated answer |
| retrievedChunks | Document chunks retrieved by the vector store |

**Why do we return retrievedChunks?**

This is particularly useful for learning and debugging.

We can inspect which parts of the document were retrieved before the AI generated the answer.

It helps us understand the retrieval stage instead of looking only at the final AI response.

### Step 8.7: Handle errors

```javascript
} catch (error) {
  console.error("RAG Error:", error);

  res.status(500).json({
    error: "Failed to answer the question",
  });
}
```

We use a `try...catch` block to handle unexpected errors.

If something goes wrong during retrieval or generation, the catch block executes.

**What is status(500)?**

HTTP 500 means Internal Server Error.

**What is console.error()?**

It logs error information in the terminal, helping developers debug the application.

---

## 9. Create a Health Check API

```javascript
app.get("/health", (req, res) => {
  res.json({ message: "RAG server is running" });
});
```

This is a simple GET endpoint.

We can use it to check whether our Express server is running.

Endpoint:

```text
GET http://localhost:3000/health
```

Expected response:

```json
{
  "message": "RAG server is running"
}
```

Note: This checks that the server is responding. It does not independently verify every RAG component.

---

## 10. Start the Server After RAG Initialization

```javascript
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
```

This is an important part of our application.

**Why do we create startServer()?**

We want to make sure our RAG system is completely initialized before accepting API requests.

Let's understand the flow.

**1. await setupRAG()**

Reads the document, loads the embedding model, generates embeddings, and initializes the vector store and retriever.

**2. app.listen()**

Starts the Express server.

```javascript
app.listen(process.env.PORT || 3000, () => {
  console.log("Server is running");
});
```

Here:
- `process.env.PORT` reads the port from the environment file.
- `|| 3000` provides a fallback port if the environment variable is missing.
- `app.listen()` starts listening for incoming HTTP requests.

**3. process.exit(1)**

If initialization fails, we log the error and terminate the application with a non-zero exit code.

**Why is this ordering important?**

If we start the server before the retriever is initialized, a user could send a question while the RAG system is still loading.

By calling `await setupRAG()` first, we avoid accepting requests before initialization finishes.

---

## 11. Complete Project Structure

After completing the implementation, your project should look like this:

```text
learning-rag-system/
│
├── documents/
│   └── express-notes.txt
│
├── node_modules/
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
└── main.js
```

Recommended `.gitignore`:

```text
node_modules/
.env
```

---

## 12. Run the Application

Open your terminal in the project directory.

Run:

```bash
npm start
```

During the first startup, the embedding model may take some time to download and initialize.

You should eventually see messages similar to:

```text
Loading document...
Loading embedding model...
RAG is ready!
Server is running
```

Your backend is now ready!

---

## 13. Test the RAG Application Using Postman

We can test our application using Postman.

### Test 1: Health Check

Method:

```text
GET
```

URL:

```text
http://localhost:3000/health
```

Expected response:

```json
{
  "message": "RAG server is running"
}
```

### Test 2: Ask a Question

Method:

```text
POST
```

URL:

```text
http://localhost:3000/ask
```

Select:

```text
Body → raw → JSON
```

Send the following request:

```json
{
  "question": "What does express.json() do?"
}
```

Expected response structure:

```json
{
  "question": "What does express.json() do?",
  "answer": "The express.json() middleware parses incoming JSON request bodies.",
  "retrievedChunks": [
    "The express.json() middleware parses incoming JSON request bodies."
  ]
}
```

The exact answer and retrieved chunks may differ depending on the model and document chunking.

### Test 3: Ask a Different Question

```json
{
  "question": "What is the purpose of POST?"
}
```

The system should retrieve relevant information from the document and generate an answer.

### Test 4: Ask a Question Not Covered by the Document

```json
{
  "question": "What is React?"
}
```

Our system prompt instructs the model to respond:

```text
The information is not available in the document.
```

However, an LLM is not guaranteed to follow instructions perfectly. This prompt-based restriction is a useful demonstration, not a security guarantee.

---

## 14. Important Concepts to Remember

| Concept | Simple Explanation |
|---|---|
| RAG | Retrieves external information before generating an AI response |
| Chunking | Dividing a large document into smaller pieces |
| Embedding | Converting text into numerical vectors |
| Embedding model | Model that generates vector representations |
| Vector Store | Stores embeddings and supports similarity search |
| Retriever | Finds relevant documents based on a query |
| Context | Retrieved information supplied to the AI model |
| LLM | AI model that understands and generates text |
| Prompt | Instructions and input supplied to the AI model |
| Semantic Search | Finding information based on meaning rather than exact words |

---

## 15. Frequently Asked Questions

**1. Why don't we send the entire document directly to the AI model?**

Sending an entire document for every question can increase token usage and make retrieval less efficient. RAG retrieves only the relevant chunks and supplies them as context.

**2. Why do we need embeddings?**

Embeddings convert text into numerical vectors, allowing the system to search for semantically similar content.

**3. Why are we using a vector store?**

It stores document embeddings and allows us to retrieve relevant information efficiently.

**4. Why are we using Hugging Face?**

We use Hugging Face Transformers.js to generate embeddings locally instead of depending on a paid embedding API.

**5. Why are we using Groq?**

Groq provides access to language models through an API. We use it to generate the final response.

**6. Are embeddings and AI-generated answers created by the same model?**

No. In our practical, Hugging Face generates embeddings locally, while Groq generates the final answer using its configured language model.

**7. Does our application save the vector data permanently?**

No. We are using `MemoryVectorStore`, which stores data in memory. The document is processed and indexed again whenever the application restarts.

**8. Does the application require internet connectivity?**

Yes, for the initial model download and for communicating with Groq. Once downloaded, the embedding model can run locally, but Groq generation still requires internet access.

**9. Can we use multiple documents?**

Yes. We can extend the application to read multiple documents, split them into chunks, and store all the chunks in the same vector store.

**10. Can we use a database instead of MemoryVectorStore?**

Yes. For larger applications, we can use persistent vector databases such as Chroma, Pinecone, or other supported vector stores.

---

## 16. Practical Challenges for Learners

Try these challenges after completing the practical.

**Challenge 1: Add more knowledge**

Add more Express.js concepts to `express-notes.txt`.

Ask questions based on the newly added information.

**Challenge 2: Change chunk configuration**

Modify:

```javascript
chunkSize: 300,
chunkOverlap: 30
```

Try different values and observe how the retrieved chunks change.

**Challenge 3: Retrieve more chunks**

Modify:

```javascript
retriever = vectorStore.asRetriever(2);
```

Try:

```javascript
retriever = vectorStore.asRetriever(3);
```

Observe the difference in retrieved content.

**Challenge 4: Create your own knowledge base**

Replace the Express.js notes with JavaScript or React notes.

Test whether the RAG application can answer questions based on your new document.

**Challenge 5: Improve the API response**

Add a property to the response that shows the number of retrieved chunks.

Hint:

```javascript
documents.length
```

---

## 17. Limitations of Our Learning RAG System

This is a beginner-friendly implementation intended to demonstrate the RAG workflow. It is not a production-ready system.

Some important limitations:

- The vector store exists only in memory.
- Documents are reprocessed whenever the server restarts.
- Only one text document is loaded in the current implementation.
- The retrieval configuration is simple and uses the top two matching chunks.
- The system prompt does not guarantee that the AI will never produce unsupported information.
- There is no authentication, authorization, rate limiting, or advanced error monitoring.
- Large documents and concurrent requests may require additional resource management.

For a production system, we would consider persistent vector storage, document ingestion pipelines, metadata filtering, stronger evaluation, access control, and monitoring.

---

## 18. Final Learning Outcome

Congratulations! You have successfully built a basic Retrieval-Augmented Generation application using Node.js.

You have learned how to:

- Create a backend using Express.js.
- Read external documents using Node.js.
- Split documents into smaller chunks.
- Generate embeddings using Hugging Face.
- Create a custom embedding class using LangChain.
- Store embeddings using MemoryVectorStore.
- Retrieve relevant chunks using a retriever.
- Send retrieved context to an LLM.
- Generate context-based answers using Groq.
- Test a RAG API using Postman.

**Remember the core RAG workflow:**

```text
DOCUMENT
   ↓
CHUNKING
   ↓
EMBEDDINGS
   ↓
VECTOR STORE
   ↓
RETRIEVAL
   ↓
CONTEXT AUGMENTATION
   ↓
LLM GENERATION
   ↓
FINAL ANSWER
```

The goal of this practical is not just to make an AI application work. It is to understand how a real-world RAG pipeline is built, how its individual components communicate, and how we can use these concepts to develop knowledge-based AI applications.

Happy Learning! 🚀