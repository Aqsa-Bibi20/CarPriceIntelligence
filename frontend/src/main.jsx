import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import Explore from "./Explore.jsx";
import Predict from "./Predict.jsx";
import Compare from "./Compare.jsx";
import { Insights, About } from "./Info.jsx";
import Assistant from "./Assistant.jsx";
import Hero from "./Hero.jsx";

const PAGES = {
  Overview: App,
  "Explore Data": Explore,
  Predictions: Predict,
  Compare,
  "EDA and Insights": Insights,
  About,
};

const css = `
nav {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
  background: #071318;
  padding: 12px;
  border-bottom: 1px solid rgba(16, 185, 129, 0.25);
}

nav button {
  background: rgba(11, 31, 36, 0.75);
  color: #cbd5e1;
  font-weight: 500;
  padding: 8px 18px;
  border-radius: 999px;
  border: 1.5px solid rgba(148, 163, 184, 0.25);
  cursor: pointer;
  transition: transform 0.22s ease, font-weight 0.22s ease, color 0.22s ease,
    border-color 0.22s ease, box-shadow 0.22s ease, background 0.22s ease;
}

/* کرسر لے جانے پر: پاپ اپ، بولڈ، اور نیون لائٹس */
nav button:hover {
  font-weight: 700;
  color: #ffffff;
  transform: translateY(-2px) scale(1.06);
  border-color: #10b981;
  background: rgba(16, 185, 129, 0.16);
  box-shadow:
    0 0 10px rgba(16, 185, 129, 0.75),
    0 0 22px rgba(52, 211, 153, 0.4),
    inset 0 0 8px rgba(16, 185, 129, 0.3);
}

/* جو ٹیب سلیکٹ ہو (Active Tab) */
nav button.on {
  font-weight: 700;
  color: #ffffff;
  background: linear-gradient(120deg, rgba(5, 150, 105, 0.45), rgba(16, 185, 129, 0.25));
  border-color: #10b981;
  box-shadow:
    0 0 12px rgba(16, 185, 129, 0.85),
    0 0 26px rgba(52, 211, 153, 0.5),
    inset 0 0 10px rgba(16, 185, 129, 0.35);
}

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
  .card img { min-width: 640px; }
  .card { overflow-x: auto; }
}

@keyframes neon-sweep {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

@keyframes neon-breathe {
  0%, 100% {
    box-shadow: 0 0 14px rgba(16, 185, 129, 0.75), 0 0 28px rgba(52, 211, 153, 0.45);
  }
  50% {
    box-shadow: 0 0 22px rgba(16, 185, 129, 0.95), 0 0 38px rgba(16, 185, 129, 0.65);
  }
}

.ai-launcher {
  position: fixed; right: 24px; bottom: 24px; z-index: 50;
  padding: 2.5px; border-radius: 999px; border: none; cursor: pointer;
  background: linear-gradient(120deg, #10b981, #34d399, #059669, #10b981);
  background-size: 260% 260%;
  animation: neon-sweep 3.2s ease infinite, neon-breathe 2.4s ease-in-out infinite;
  transition: transform 0.2s ease;
}

.ai-launcher:hover { transform: translateY(-2px) scale(1.04); }

.ai-launcher-core {
  display: flex; align-items: center; gap: 9px;
  padding: 12px 20px; border-radius: 999px;
  background: radial-gradient(circle at 25% 25%, #0d2b28, #071318 80%);
  color: #ecfdf5; font-size: 0.98rem; font-weight: 700; letter-spacing: 0.3px;
  white-space: nowrap;
}

.chat-popup {
  position: fixed; right: 24px; bottom: 92px; z-index: 50;
  width: min(390px, calc(100vw - 32px)); max-height: 75vh; overflow-y: auto;
  background: white; border-radius: 18px;
  box-shadow: 0 14px 38px rgba(15, 23, 42, 0.28); border: 1px solid #e2e8f0;
}

.chat-popup-head {
  position: sticky; top: 0; z-index: 2; display: flex; justify-content: space-between;
  align-items: center; padding: 11px 14px; background: #071318; color: white;
  border-radius: 18px 18px 0 0; font-weight: 600;
}

.chat-popup-head button {
  background: transparent; color: white; border: none; font-size: 1.1rem; padding: 2px 6px; cursor: pointer;
}

.chat-popup .page { margin-top: 0; padding: 8px; }

/* KPI Cards (Total ads, Average price, Median price, Brands, Cities) - Neon Pop & Glow */
.kpi {
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
  cursor: pointer;
}

.kpi:hover {
  transform: translateY(-4px) scale(1.04);
  border-color: #22d3ee !important;
  box-shadow:
    0 0 12px rgba(16, 185, 129, 0.72),
    0 0 24px rgba(52, 211, 153, 0.35),
    inset 0 0 8px rgba(16, 185, 129, 0.2) !important;
}

/* کرسر لے جانے پر اندر موجود نمبر کی چمک اور بولڈ ہونا */
.kpi:hover strong {
  color: #059669;
  text-shadow: 0 0 10px rgba(16, 185, 129, 0.45);
  transition: color 0.25s ease, text-shadow 0.25s ease;
}
  .hero-banner {
  padding: 28px 24px;
  border-radius: 16px;
  background: linear-gradient(135deg, #0b132b 0%, #0f2942 55%, #113c5a 100%);
  border: 1px solid rgba(34, 211, 238, 0.25);
  box-shadow: 0 10px 30px rgba(2, 6, 23, 0.25);
  color: #f8fafc;
  margin-bottom: 18px;
  text-align: center; /* سب کچھ سینٹر میں کرنے کے لیے */
}

.hero-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #22d3ee;
  margin-bottom: 6px;
}

.hero-banner h1 {
  margin: 0 0 6px;
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #ffffff;
}

.hero-banner p {
  margin: 0 auto; 
  font-size: 0.98rem;
  color: #cbd5e1;
  max-width: 640px;
}
`;

function AiIcon({ open }) {
  if (open) {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#f472b6"
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <defs>
        <filter id="neonGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d="M12 2.5l2.2 5.3L19.5 10l-5.3 2.2L12 17.5l-2.2-5.3L4.5 10l5.3-2.2L12 2.5z"
        fill="#34d399"
        filter="url(#neonGlow)"
      />
    </svg>
  );
}

function Shell() {
  const [page, setPage] = useState("Overview");
  const [chatOpen, setChatOpen] = useState(false);
  const Page = PAGES[page];
  return (
    <>
      <style>{css}</style>
      <nav>
        {Object.keys(PAGES).map((p) => (
          <button
            key={p}
            className={p === page ? "on" : ""}
            onClick={() => setPage(p)}
          >
            {p}
          </button>
        ))}
      </nav>
      <Hero page={page} />
      <Page />
      {chatOpen && (
        <div className="chat-popup">
          <div className="chat-popup-head">
            <span>GaariGuru AI</span>
            <button onClick={() => setChatOpen(false)} aria-label="Close">
              ✕
            </button>
          </div>
          <Assistant />
        </div>
      )}
      <button
        className="ai-launcher"
        onClick={() => setChatOpen(!chatOpen)}
        aria-label="Open AI Assistant"
      >
        <span className="ai-launcher-core">
          <AiIcon open={chatOpen} />
          <span>{chatOpen ? "Close" : "Ask AI"}</span>
        </span>
      </button>
    </>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Shell />
  </StrictMode>,
);
