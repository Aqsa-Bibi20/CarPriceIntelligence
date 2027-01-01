import { useState } from "react";
import heroCarImg from "./hero-car.png";
import "./Hero.css";

const SUBTITLES = {
  Overview: "Know what a used car is worth before you buy or sell it.",
  "Explore Data": "Browse and filter used car listings across brands, cities, and years.",
  Predictions: "Estimate a fair asking price for any car in seconds.",
  Compare: "Compare two cars side by side to spot the better deal.",
  "EDA and Insights": "Explore market charts, price patterns, and key takeaways.",
  About: "Learn how GaariGuru works, its dataset, and model accuracy.",
};

export default function Hero({ page = "Overview" }) {
  const [beep, setBeep] = useState(false);
  const compact = page !== "Overview";

  const honk = () => {
    setBeep(true);
    setTimeout(() => setBeep(false), 900);
  };

  return (
    <header className={`hero-banner hero-road${compact ? " hero-compact" : ""}`}>
      <div className="hero-top">
        <div className="hero-copy">
          <h1>GaariGuru</h1>
          <p>{SUBTITLES[page] || SUBTITLES.Overview}</p>
        </div>

        <div className="hero-right-car" aria-hidden="true">
          <div className="hero-right-glow" />
          <img
            src={heroCarImg}
            alt="GaariGuru sleek sports sedan"
            className="hero-showcase-img"
          />
        </div>
      </div>

      <div className="road">
        <button className={`car ${beep ? "honk" : ""}`} onClick={honk} aria-label="Honk the car horn">
          {beep && <span className="beep">Beep beep!</span>}
          <div className="speed-lines" aria-hidden="true">
            <span className="s1" />
            <span className="s2" />
            <span className="s3" />
          </div>
          <svg width="130" height="62" viewBox="0 0 130 62" aria-hidden="true">
            <path d="M8 46V34q2-7 12-8l14-2 16-16q3-3 8-3h30q5 0 9 4l15 16 10 3q6 2 6 9v9z" fill="#10b981" />
            <path d="M44 24l12-12h14v12zM76 12h9q3 0 6 3l9 9H76z" fill="#06281e" />
            <rect x="120" y="32" width="8" height="6" rx="3" fill="#fde047" />
            {[34, 98].map((x) => (
              <g key={x} className="wheel" style={{ transformOrigin: `${x}px 47px` }}>
                <circle cx={x} cy="47" r="12" fill="#020617" stroke="#e2e8f0" strokeWidth="3" />
                <path d={`M${x - 8} 47h16M${x} 39v16`} stroke="#94a3b8" strokeWidth="2" />
              </g>
            ))}
          </svg>
        </button>
      </div>
    </header>
  );
}
