import { useEffect, useState } from "react";

import "./Fx.css";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const lakh = (v) => (v == null ? "–" : `${(v / 100000).toFixed(1)} lakh`);
const get = (path) => fetch(API + path).then((r) => { if (!r.ok) throw new Error(); return r.json(); });

function CarPicker({ title, options, onResult, win }) {
  const [car, setCar] = useState({ brand: "", model: "", year: "" });
  const [models, setModels] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!car.brand) return;
    let current = true;
    get(`/choices?${new URLSearchParams({ brand: car.brand })}`)
      .then((d) => current && setModels(d.models))
      .catch(() => current && setError("Cannot reach the API."));
    return () => { current = false; };
  }, [car.brand]);

  useEffect(() => {
    let current = true;
    setStats(null);
    onResult(null);
    if (!car.brand || !car.model) return;
    const q = new URLSearchParams(Object.entries(car).filter(([, v]) => v));
    get(`/summary?${q}`)
      .then((s) => {
        if (!current) return;
        setStats(s);
        onResult({ name: `${car.brand} ${car.model} ${car.year}`, ...s });
        setError("");
      })
      .catch(() => current && setError("Cannot reach the API."));
    return () => { current = false; };
  }, [car]);

  const select = (key, label, list = []) => (
    <label>
      {label}
      <select
        value={car[key]}
        onChange={(e) => setCar({ ...car, [key]: e.target.value, ...(key === "brand" && { model: "" }) })}
      >
        <option value="">{key === "year" ? "All years" : "Select"}</option>
        {list.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );

  return (
    <section className={win ? "card win" : "card"}>
      <h2>{title}</h2>
      <div className="filters">
        {select("brand", "Brand", options.brand)}
        {select("model", "Model", car.brand ? models : [])}
        {select("year", "Year", options.year)}
      </div>
      {error && <p className="error">{error}</p>}
      {stats && (
        <>
          <p className="price">{lakh(stats.median_price)}</p>
          <p>Median asking price</p>
          <p>Average: {lakh(stats.average_price)}</p>
          <p>Ads found: {stats.total_ads} {stats.total_ads < 5 && "(too few to trust)"}</p>
        </>
      )}
    </section>
  );
}

export default function Compare() {
  const [options, setOptions] = useState({});
  const [a, setA] = useState(null);
  const [b, setB] = useState(null);

  useEffect(() => { get("/options").then(setOptions).catch(() => {}); }, []);

  let verdict = "Choose a brand and model on both sides.";
  if (a && b) {
    if (!a.total_ads || !b.total_ads) verdict = "No ads found for one of these choices.";
    else {
      const [low, high] = a.median_price <= b.median_price ? [a, b] : [b, a];
      verdict = a.median_price === b.median_price
        ? "Both have the same median asking price."
        : `${low.name} is cheaper than ${high.name} by ${lakh(high.median_price - low.median_price)} (median).`;
    }
  }

  const both = a?.total_ads && b?.total_ads && a.median_price !== b.median_price;

  return (
    <main className="page">
      <div className="grid versus">
        <CarPicker title="Car 1" options={options} onResult={setA} win={both && a.median_price < b.median_price} />
        <CarPicker title="Car 2" options={options} onResult={setB} win={both && b.median_price < a.median_price} />
      </div>
      <section className="card">
        <strong>{verdict}</strong>
        <p className="note">Based on asking prices in the ads. Condition and features are not compared.</p>
      </section>
    </main>
  );
}
