import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const CHARTS = [
  ["01_price_distribution", "Car prices",
    "Most cars cost less than 1 crore. Only a few cars are very expensive."],
  ["02_brands", "Brands",
    "Toyota, Suzuki and Honda have the most ads. Among the top 10, Haval has the highest middle price."],
  ["03_price_factors", "What changes the price",
    "Cars with bigger engines usually cost more. Older and more driven cars usually cost less."],
  ["04_city_fuel_transmission", "City, fuel and gear type",
    "Automatic cars usually cost more than manual cars. CNG and LPG cars are cheaper."],
  ["05_models", "Popular models",
    "Among the 10 most listed models, Yaris has the highest middle price and Mehran the lowest."],
];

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
      

      {CHARTS.map(([file, title, text]) => (
        <section className="card" style={{ marginBottom: 18 }} key={file}>
          <h2>{title}</h2>
          <img
            src={`${API}/eda/${file}.png`}
            alt={`${title} chart`}
            style={{ display: "block", width: "100%", height: "auto" }}
          />
          <p className="note">{text}</p>
        </section>
      ))}
    </>
  );
}
