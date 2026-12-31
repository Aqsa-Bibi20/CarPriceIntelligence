import { useEffect, useState } from "react";
import { PriceMeter } from "./Fx.jsx";


const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const lakh = (v) => `${(v / 100000).toFixed(1)} lakh`;

export default function Predict() {
  const [options, setOptions] = useState({});
  const [choices, setChoices] = useState({
    models: [],
    years: [],
    variants: [],
    fuels: [],
    transmissions: [],
  });
  const [car, setCar] = useState({
    brand: "", model: "", variant: "", city: "", fuel_type: "", transmission: "",
    year: "", mileage_km: "", engine_cc: "",
  });
  const [asking, setAsking] = useState("");
  const [price, setPrice] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/options`).then((r) => r.json()).then(setOptions)
      .catch(() => setError("Cannot reach the API."));
  }, []);

  // models, years, variants, fuels, and transmissions depend on selections
  useEffect(() => {
    if (!car.brand) return;
    let current = true;
    const q = new URLSearchParams({
      brand: car.brand,
      model: car.model,
      year: car.year || 0,
    });
    fetch(`${API}/choices?${q}`).then((r) => r.json())
      .then((d) => current && setChoices(d))
      .catch(() => current && setError("Cannot load models."));
    return () => { current = false; };
  }, [car.brand, car.model, car.year]);

  const set = (key, value) => {
    const next = { ...car, [key]: value };
    if (key === "brand") { next.model = ""; next.variant = ""; }
    if (key === "brand" || key === "model") next.year = "";
    if (["brand", "model", "year"].includes(key)) { next.fuel_type = ""; next.transmission = ""; }
    if (key === "model" || key === "year") next.variant = "";
    setCar(next);
    setPrice(null);
  };

  const submit = async () => {
    setError("");
    setPrice(null);
    const needed = ["brand", "model", "city", "fuel_type", "transmission", "year"];
    if (needed.some((k) => !car[k])) return setError("Please fill all fields marked *.");
    const body = {
      ...car,
      variant: car.variant || "Unknown",
      year: Number(car.year),
      mileage_km: car.mileage_km === "" ? null : Number(car.mileage_km),
      engine_cc: car.engine_cc === "" ? null : Number(car.engine_cc),
    };
    try {
      const res = await fetch(`${API}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) return setError("Check values: mileage 0 to 500,000 km, engine 600 to 6,000 cc.");
      setPrice((await res.json()).predicted_price_pkr);
    } catch {
      setError("Cannot reach the API.");
    }
  };

  const select = (key, label, list = []) => (
    <label>
      {label}
      <select value={car[key]} onChange={(e) => set(key, e.target.value)}>
        <option value="">Select</option>
        {(list || []).map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
  const number = (key, label) => (
    <label>
      {label}
      <input type="number" value={car[key]} onChange={(e) => set(key, e.target.value)} />
    </label>
  );

  const rawAsking = asking !== "" && Number(asking) > 0 ? Number(asking) : null;
  const effectiveAsking =
    rawAsking !== null && price && rawAsking < 10000 && price >= 100000
      ? rawAsking * 100000
      : rawAsking;
  const diff =
    price && effectiveAsking !== null
      ? ((effectiveAsking - price) / price) * 100
      : null;

  return (
    <main className="page">
      <section className="card">
        <h2>Estimate a car's asking price</h2>
        <div className="filters">
          {select("brand", "Brand *", options.brand)}
          {select("model", "Model *", car.brand ? choices.models : [])}
          {select("year", "Year *", car.model ? choices.years : [])}
          {select("variant", "Variant", car.model ? choices.variants : [])}
          {select("city", "City *", options.city)}
          {select("fuel_type", "Fuel *", choices.fuels)}
          {select("transmission", "Transmission *", choices.transmissions)}
          {number("mileage_km", "Mileage (km)")}
          {number("engine_cc", "Engine (cc)")}
          <label>
            Ad's asking price (PKR or lakh, optional)
            <input
              type="number"
              placeholder="e.g. 3200000 or 32"
              value={asking}
              onChange={(e) => setAsking(e.target.value)}
            />
          </label>
          <button onClick={submit}>Estimate price</button>
        </div>
        {error && <p className="error">{error}</p>}
        {price && <p className="price">Estimated: {lakh(price)}</p>}
        {diff !== null && <PriceMeter diff={diff} />}
        {diff !== null && (
          <p>
            <strong>Asking price status: </strong>
            Comparing asking price ({lakh(effectiveAsking)}) against estimate ({lakh(price)}):{" "}
            {Math.abs(diff) <= 10
              ? `around the estimate (${Math.abs(diff).toFixed(0)}% ${diff >= 0 ? "above" : "below"}).`
              : diff > 10
              ? `higher/above the estimate by ${Math.abs(diff).toFixed(0)}%.`
              : `lower/below the estimate by ${Math.abs(diff).toFixed(0)}%.`}
          </p>
        )}
        <p className="note">
          This is a model estimate of an asking price, not a final sale price. It cannot see the car's
          condition, accidents or paint. Rare and very expensive cars can have large errors.
        </p>
      </section>
      <section className="card" style={{ marginTop: 16 }}>
        <h2>How accurate is this estimate?</h2>
        <p>
          The Random Forest model was tested on 2,118 ads it had not seen. On average,
          its estimate was off by 4.35 lakh (MAE).
        </p>
        <p className="note">
          RMSE: 10.86 lakh. R²: 0.962. Cars under 20 lakh have a larger error in percentage
          terms, and some very expensive cars can be far off.
        </p>
      </section>
    </main>
  );
}