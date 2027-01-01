import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import OverviewExtras from "./OverviewExtras.jsx";
import { CountUp } from "./Fx.jsx";
const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const FILTERS = [
  ["brand", "Brand"],
  ["model", "Model"],
  ["year", "Year"],
  ["city", "City"],
  ["fuel_type", "Fuel"],
  ["transmission", "Transmission"],
];

const lakh = (v) => (v == null ? "–" : `${(v / 100000).toFixed(1)} lakh`);

async function get(path) {
  const res = await fetch(API + path);
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}

function Card({ title, note, children }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
      <p className="note">{note}</p>
    </section>
  );
}

// Plain-language finding, worked out from the data on screen
function finding(rows, key) {
  if (!rows.length) return "No ads match these filters.";
  const top = rows.reduce((a, b) => (b.median > a.median ? b : a));
  return `${top[key]} has the highest median asking price here: ${lakh(top.median)} (${top.count} ads).`;
}

function PriceBars({ rows, name, color }) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={rows} layout="vertical" margin={{ left: 20 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(148, 163, 184, 0.22)" />
        <XAxis type="number" tickFormatter={(v) => Math.round(v / 100000)} stroke="#94a3b8" />
        <YAxis type="category" dataKey={name} width={90} stroke="#cbd5e1" />
        <Tooltip formatter={(v) => [lakh(v), "Median price"]} />
        <Bar dataKey="median" fill={color} radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function App() {
  const [options, setOptions] = useState({});
  const [choices, setChoices] = useState({
    models: [],
    years: [],
    fuels: [],
    transmissions: [],
  });
  const [filters, setFilters] = useState({});
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    get("/options")
      .then(setOptions)
      .catch(() => setError("Cannot reach the API."));
  }, []);

  useEffect(() => {
    if (!filters.brand) return;
    let current = true;
    const q = new URLSearchParams({
      brand: filters.brand,
      model: filters.model || "",
      year: filters.year || 0,
    });
    get("/choices?" + q.toString())
      .then((d) => current && setChoices(d))
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [filters.brand, filters.model, filters.year]);

  useEffect(() => {
    let current = true; // ignore old replies if filters change quickly
    const chosen = Object.entries(filters).filter(([, v]) => v);
    const q = "?" + new URLSearchParams(chosen).toString();
    Promise.all([
      get("/summary" + q),
      get("/charts/brand" + q),
      get("/charts/year" + q),
      get("/charts/city" + q),
    ])
      .then(([summary, brand, year, city]) => {
        if (!current) return;
        setData({
          summary,
          brand,
          year: year.filter((r) => r.year >= 1995),
          city,
        });
        setError("");
      })
      .catch(
        () =>
          current && setError("Cannot reach the API. Is the backend running?"),
      );
    return () => {
      current = false;
    };
  }, [filters]);

  const onFilterChange = (key, value) => {
    const next = { ...filters, [key]: value };
    if (key === "brand") {
      next.model = "";
      next.year = "";
      next.fuel_type = "";
      next.transmission = "";
    } else if (key === "model") {
      next.year = "";
      next.fuel_type = "";
      next.transmission = "";
    } else if (key === "year") {
      next.fuel_type = "";
      next.transmission = "";
    }
    setFilters(next);
  };

  const getDropdownList = (key) => {
    if (key === "brand") return options.brand || [];
    if (key === "city") return options.city || [];
    if (key === "model")
      return filters.brand ? choices.models || [] : options.model || [];
    if (key === "year")
      return filters.model ? choices.years || [] : options.year || [];
    if (key === "fuel_type")
      return filters.model ? choices.fuels || [] : options.fuel_type || [];
    if (key === "transmission")
      return filters.model
        ? choices.transmissions || []
        : options.transmission || [];
    return [];
  };

  const s = data?.summary;
  const newest = data?.year.at(-1);

  return (
    <>
      <main>
        <div className="filters">
          {FILTERS.map(([key, label]) => (
            <label key={key}>
              {label}
              <select
                value={filters[key] || ""}
                onChange={(e) => onFilterChange(key, e.target.value)}
              >
                <option value="">All</option>
                {getDropdownList(key).map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
          ))}
          <button onClick={() => setFilters({})}>Reset</button>
        </div>


        {error && <p className="error">{error}</p>}
        {!data && !error && <p>Loading…</p>}

        {data && (
          <>
            <div className="kpis">
              {[
                ["Total ads", <CountUp value={s.total_ads} />],
                ["Average price", <CountUp value={s.average_price} format={lakh} />],
                ["Median price", <CountUp value={s.median_price} format={lakh} />],
                ["Brands", <CountUp value={s.brands} />],
                ["Cities", <CountUp value={s.cities} />],
              ].map(([label, value]) => (
                <div className="kpi" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
            <div className="card" style={{ marginBottom: 18 }}>
              <h2>Know a fair price before you buy or sell</h2>
              <p>
                GaariGuru studies used car ads from PakWheels,
                shows market patterns and estimates an asking price.
              </p>
              <h2>Key findings from all ads</h2>
              <ul>
                <li>Toyota, Suzuki and Honda have the most ads.</li>
                <li>
                  Bigger engines tend to go with higher prices (correlation
                  0.63).
                </li>
                <li>
                  Automatic cars have a higher median price than manual cars.
                </li>
                <li>
                  A few very expensive cars pull the average above the median.
                </li>
              </ul>
            </div>
            <div className="grid">
              <Card
                title="Price by brand (most listed)"
                note={finding(data.brand, "brand")}
              >
                <PriceBars rows={data.brand} name="brand" color="#10b981" />
              </Card>
              <Card
                title="Price by city (most listed)"
                note={finding(data.city, "city")}
              >
                <PriceBars rows={data.city} name="city" color="#f59e0b" />
              </Card>
            </div>

            <Card
              title="Median price by model year (1995 onwards)"
              note={
                newest
                  ? `Model year ${newest.year}: median ${lakh(newest.median)}. Newer cars usually cost more.`
                  : "No ads match these filters."
              }
            >
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data.year}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.22)" />
                  <XAxis dataKey="year" stroke="#94a3b8" />
                  <YAxis tickFormatter={(v) => v / 100000} stroke="#94a3b8" />
                  <Tooltip formatter={(v) => [lakh(v), "Median price"]} />
                  <Line dataKey="median" stroke="#10b981" strokeWidth={3} dot={{ r: 3, fill: "#34d399" }} activeDot={{ r: 6, fill: "#10b981" }} />
                </LineChart>
              </ResponsiveContainer>
            </Card>
            <OverviewExtras />
            <p className="note">
              Chart values are in lakh PKR. These are asking prices from
              PakWheels ads collected on 28 September 2026, not final sale
              prices.
            </p>
          </>
        )}
      </main>
    </>
  );
}
