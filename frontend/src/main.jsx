import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import Explore from "./Explore.jsx";
import Predict from "./Predict.jsx";
import Compare from "./Compare.jsx";
import { Insights, About } from "./Info.jsx";
import Assistant from "./Assistant.jsx";

const PAGES = { Overview: App, "Explore Data": Explore, Predictions: Predict, Compare, "EDA and Insights": Insights, "AI Assistant": Assistant, About };
const css = `
nav { position: sticky; top: 0; z-index: 5; display: flex; gap: 8px; justify-content: center;
  flex-wrap: wrap; background: #0f172a; padding: 10px; }
nav button { background: transparent; }
nav button.on { background: #0d9488; }
.page { margin-top: 24px; }
.scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
th, td { padding: 9px; text-align: left; border-bottom: 1px solid #e2e8f0; }
th.sort { cursor: pointer; color: #0f766e; }
input { padding: 9px; border-radius: 10px; border: 1px solid #cbd5e1; }
.pager { display: flex; gap: 10px; align-items: center; justify-content: center; margin-top: 12px; }
button:disabled { opacity: 0.4; }
.price { font-size: 2rem; font-weight: 700; color: #0f766e; }
@media (max-width: 600px) {
  nav { flex-wrap: nowrap; justify-content: flex-start; overflow-x: auto; }
  nav button { flex: 0 0 auto; }
  .card:has(img) { overflow-x: auto; }
  .card img { min-width: 640px; }
}
`;

function Shell() {
  const [page, setPage] = useState("Overview");
  const Page = PAGES[page];
  return (
    <>
      <style>{css}</style>
      <nav>
        {Object.keys(PAGES).map((p) => (
          <button key={p} className={p === page ? "on" : ""} onClick={() => setPage(p)}>{p}</button>
        ))}
      </nav>
      <Page />
    </>
  );
}

createRoot(document.getElementById("root")).render(<StrictMode><Shell /></StrictMode>);
