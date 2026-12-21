import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load previous chat
  useEffect(() => {
    const getChats = async () => {
      try {
        const response = await axios.get("http://localhost:8080/api/chat");
        setMessages(response.data);
      } catch (err) {
        console.log(err);
      }
    };
    getChats();
  }, []);

  // Send Question to backend
  const sendMessage = async () => {
    if (!question.trim()) return;
    setLoading(true);

    try {
      const response = await axios.post("http://localhost:8080/api/chat", {question: question});

      setMessages([...messages, response.data]);
      setQuestion("");
    } catch (err) {
      console.log(err);
      alert("Unable to get the response.");
    }
  };
  return (
    <div className="container py-5">
      <div className="chat-box mx-auto">
        <h2 className="text-center text-primary mb-4">AI Buddy</h2>

        <div className="messages">
          {
            messages.map(data => (
              <div key={data._id}>
                <div className="user-message">{data.question}</div>
                <div className="ai-message">{data.aiResponse}</div>
              </div>
            ))
          }

          {
            loading && (
              <div className="ai-message">Gemini is thinking...</div>
            )
          }
        </div>
        <div className="input-area">
          <input 
          className="form-control"
          placeholder="Ask me anything"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
           type="text" />

          <button className="btn btn-primary" onClick={sendMessage} disabled={loading}>Ask Gemini</button>
        </div>
      </div>
    </div>
  );
}

export default App;
