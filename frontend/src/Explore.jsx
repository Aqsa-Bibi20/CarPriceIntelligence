import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const COLS = [
  ["brand", "Brand"], ["model", "Model"], ["year", "Year", true],
  ["price_pkr", "Price (PKR)", true], ["mileage_km", "Mileage (km)", true], ["city", "City"],
];

export default function Explore() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState({ by: "price_pkr", order: "desc" });
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    const q = new URLSearchParams({ search, sort_by: sort.by, order: sort.order, page });
    fetch(`${API}/cars?${q}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((d) => { if (current) { setData(d); setError(""); } })
      .catch(() => current && setError("Cannot reach the API."));
    return () => { current = false; };
  }, [search, sort, page]);

  const sortBy = (by) => {
    setSort({ by, order: sort.by === by && sort.order === "desc" ? "asc" : "desc" });
    setPage(1);
  };
  const pages = data ? Math.max(1, Math.ceil(data.total / 20)) : 1;

  return (
    <main className="page">
      <section className="card">
        <h2>Explore car ads</h2>
        <input
          placeholder="Search, e.g. Civic 2018"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        {error && <p className="error">{error}</p>}
        <p className="note">
          {data ? `${data.total.toLocaleString()} ads found.` : "Loading…"} Click Year, Price or Mileage to sort.
        </p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {COLS.map(([key, label, sortable]) => (
                  <th key={key} className={sortable ? "sort" : ""} onClick={sortable ? () => sortBy(key) : undefined}>
                    {label} {sort.by === key ? (sort.order === "asc" ? "▲" : "▼") : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data?.rows.map((row, i) => (
                <tr key={i} title={row.title}>
                  {COLS.map(([key]) => (
                    <td key={key}>
                      {key === "price_pkr" || key === "mileage_km"
                        ? row[key]?.toLocaleString() ?? "–"
                        : row[key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pager">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      </section>
    </main>
  );
}
