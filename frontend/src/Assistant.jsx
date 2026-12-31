import { useEffect, useRef, useState } from "react";
import "./Assistant.css";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const QUESTIONS = [
  ["🔍", "What should I check before buying a used car?"],
  ["💰", "Should I pay advance money?"],
  ["📝", "How do I transfer a car's ownership?"],
  ["📄", "Which documents should I check?"],
  ["🧾", "What is token tax?"],
];

// keeps the chat when the box is closed and opened again
let savedChat = [];

export default function Assistant() {
  const [chat, setChat] = useState(savedChat);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const end = useRef(null);

  useEffect(() => {
    savedChat = chat;
    if (chat.length) end.current?.scrollIntoView({ block: "nearest" });
  }, [chat, loading]);

  const ask = async (question) => {
    const q = question.trim();
    if (q.length < 3 || loading) return;
    setText("");
    setLoading(true);
    const before = [...savedChat, { from: "you", text: q }];
    savedChat = before;
    setChat(before);
    let reply;
    try {
      const res = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      reply = { from: "ai", text: data.answer.replaceAll("**", ""), sources: data.sources };
    } catch {
      reply = { from: "ai", text: "I could not get an answer. Please try again in a minute.", sources: [] };
    }
    savedChat = [...before, reply];
    setChat(savedChat);
    setLoading(false);
  };

  return (
    <div className="bot">
      <div className="bot-body">
        {chat.length === 0 && (
          <div className="bot-hello">
            <div className="bot-orb" aria-hidden="true">🚗</div>
            <h3>How can I help you?</h3>
            <p>Ask me about buying, checking or transferring a used car.</p>
          </div>
        )}

        {chat.map((m, i) => (
          <div key={i} className={`bubble ${m.from}`}>
            <p>{m.text}</p>
            {m.sources?.length > 0 && (
              <details>
                <summary>Show sources ({m.sources.length})</summary>
                {m.sources.map((s, j) => {
                  const url = s.source?.match(/https?:\/\/\S+/)?.[0];
                  return (
                    <div className="source" key={j}>
                      <strong>{s.title}</strong>
                      <p>{s.text}</p>
                      {url ? <a href={url} target="_blank" rel="noreferrer">{s.source}</a> : <span>{s.source}</span>}
                    </div>
                  );
                })}
              </details>
            )}
          </div>
        ))}

        {loading && (
          <div className="bubble ai dots" aria-label="Thinking">
            <i /><i /><i />
          </div>
        )}

        <div className="chips">
          {QUESTIONS.map(([icon, q]) => (
            <button key={q} className="chip" disabled={loading} onClick={() => ask(q)}>
              <span aria-hidden="true">{icon}</span> {q}
            </button>
          ))}
        </div>
        <div ref={end} />
      </div>

      <div className="bot-input">
        <input
          aria-label="Your question"
          placeholder="Type your question…"
          maxLength={300}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask(text)}
        />
        <button className="send" disabled={loading} onClick={() => ask(text)} aria-label="Send">➤</button>
      </div>
      <p className="bot-note">General guidance only. Some sources are unofficial.</p>
    </div>
  );
}
