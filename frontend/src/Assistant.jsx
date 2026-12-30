import { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const EXAMPLES = [
  "What should I check before buying a used car?",
  "Should I pay advance money?",
  "How do I transfer a car's ownership?",
];

export default function Assistant() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const ask = async (text) => {
    if (text.trim().length < 3)
      return setError("Please type a longer question.");
    setQuestion(text);
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });
      if (!res.ok) throw new Error();
      setResult(await res.json());
    } catch {
      setError("Could not get an answer. Check that the backend is running.");
    }
    setLoading(false);
  };

  return (
    <main className="page">
      <section className="card" style={{ marginBottom: 16 }}>
        <h2>Ask the Car Price Intelligence assistant</h2>
        <p className="note">
          Ask about checking a used car, ownership transfer, token tax or our
          data.
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input
            style={{ flex: "1 1 240px" }}
            placeholder="Type your question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !loading && ask(question)}
          />
          <button disabled={loading} onClick={() => ask(question)}>
            {loading ? "Thinking…" : "Ask"}
          </button>
        </div>
        <div
          style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}
        >
          {EXAMPLES.map((q) => (
            <button key={q} disabled={loading} onClick={() => ask(q)}>
              {q}
            </button>
          ))}
        </div>
        {error && <p className="error">{error}</p>}
      </section>

      {result && (
        <section className="card">
          <h2>Answer</h2>
          <p style={{ whiteSpace: "pre-wrap" }}>
            {result.answer.replaceAll("**", "")}
          </p>
          {result.sources.length > 0 && <h2>Sources</h2>}
          {result.sources.map((s, i) => {
            const url = s.source?.match(/https?:\/\/\S+/)?.[0];
            return (
              <div
                key={i}
                style={{ borderTop: "1px solid #e2e8f0", paddingTop: 8 }}
              >
                <strong>{s.title}</strong>
                <p>{s.text}</p>
                <p className="note" style={{ overflowWrap: "anywhere" }}>
                  {url ? (
                    <a href={url} target="_blank" rel="noreferrer">
                      {s.source}
                    </a>
                  ) : (
                    s.source
                  )}
                </p>
              </div>
            );
          })}
          <p className="note">
            General guidance only. Some sources are unofficial, and tax or
            transfer rules can change.
          </p>
        </section>
      )}
    </main>
  );
}
