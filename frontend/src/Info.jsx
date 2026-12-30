const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const DATASET =
  "https://www.kaggle.com/datasets/danishjmeo/pakistan-used-cars-dataset-prices-and-specs-2026";

const CHARTS = [
  [
    "01_price_distribution",
    "Price distribution",
    "Prices are right-skewed: most cars are below 1 crore, with a few very expensive ones.",
  ],
  [
    "02_brands",
    "Brands",
    "Toyota, Suzuki and Honda have the most ads. Haval has the highest median price among the top 10.",
  ],
  [
    "03_price_factors",
    "What relates to price",
    "Correlation with price: engine size 0.63, car age -0.33, mileage -0.27. This does not prove cause.",
  ],
  [
    "04_city_fuel_transmission",
    "City, fuel and transmission",
    "Rawalpindi and Sargodha are lower than the other top cities. Automatic cars have a higher median than manual.",
  ],
  [
    "05_models",
    "Popular models",
    "Among the 10 most listed models, Yaris has the highest median price and Mehran the lowest.",
  ],
];

const DICTIONARY = [
  ["listing_id", "ID number of the ad"],
  ["title", "Heading of the ad"],
  ["brand", "Car company, for example Toyota"],
  ["model", "Car model, for example Corolla"],
  ["variant", "Version of the model"],
  ["year", "Model year"],
  ["price_pkr", "Asking price in Pakistani rupees"],
  ["price_outlier_flag", "Dataset provider's mark for an unusual price"],
  ["mileage_km", "Distance driven in kilometres"],
  ["mileage_flag", "Dataset provider's mark for a mileage problem"],
  ["fuel_type", "Petrol, diesel, hybrid, electric and so on"],
  ["transmission", "Automatic or manual"],
  ["engine_cc", "Engine size in cc"],
  ["engine_cc_flag", "Dataset provider's mark for an engine size problem"],
  ["city", "City of the ad"],
  ["link", "Web address of the ad"],
  ["scraped_at", "When the ad was collected"],
];

const gap = { marginBottom: 16 };

export function Insights() {
  return (
    <main className="page">
      {CHARTS.map(([file, title, finding]) => (
        <section className="card" style={gap} key={file}>
          <h2>{title}</h2>
          <img
            src={`${API}/eda/${file}.png`}
            alt={`${title} chart`}
            style={{ display: "block", width: "100%", height: "auto" }}
          />
          <p className="note">{finding}</p>
        </section>
      ))}
    </main>
  );
}

export function About() {
  return (
    <main className="page">
      <section className="card" style={gap}>
        <h2>About Car Price Intelligence</h2>
        <p>
          Buyers and sellers in Pakistan often do not know a fair price for a
          used car. Car Price Intelligence shows market patterns and estimates
          an asking price.
        </p>
        <h2>Data</h2>
        <p>
          10,589 PakWheels ads collected on 28 September 2026, shared on Kaggle
          for research and educational use.{" "}
          <a href={DATASET} target="_blank" rel="noreferrer">
            View the dataset on Kaggle
          </a>
        </p>
        <h2>Method</h2>
        <p>
          Impossible mileage and engine values were blanked, not deleted. Models
          were trained on 80% of the data and tested on 20%.
        </p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>MAE (lakh)</th>
                <th>RMSE (lakh)</th>
                <th>R²</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Median baseline</td>
                <td>27.49</td>
                <td>57.03</td>
                <td>-0.051</td>
              </tr>
              <tr>
                <td>Linear Regression</td>
                <td>8.94</td>
                <td>20.31</td>
                <td>0.867</td>
              </tr>
              <tr>
                <td>Random Forest (used)</td>
                <td>4.35</td>
                <td>10.86</td>
                <td>0.962</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h2>Limitations</h2>
        <p>
          Asking prices are not sale prices. Car condition is unknown. Rare and
          very expensive cars can have large errors. Assembly (local or
          imported) is not in the dataset.
        </p>
      </section>

      <section className="card">
        <h2>Data dictionary</h2>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Column</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              {DICTIONARY.map(([name, meaning]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
