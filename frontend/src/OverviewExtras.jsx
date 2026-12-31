import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export default function OverviewExtras() {
  const [summary, setSummary] = useState("Writing summary…");

  useEffect(() => {
    fetch(`${API}/ai-summary`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((d) => setSummary(d.summary))
      .catch(() => setSummary("AI summary is not available right now."));
  }, []);

  return (
    <>
      <section className="card" style={{ margin: "18px 0" }}>
        <h2>Summary of all ads</h2>
        <p>{summary}</p>
        <p className="note">Written by AI from the dataset numbers. It does not change with filters.</p>
      </section>
    </>
  );
}
