import { useEffect, useState } from "react";
import "./Fx.css";

export function CountUp({ value, format = (v) => v.toLocaleString() }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let frame, start;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = (t) => {
      start ??= t;
      const p = still ? 1 : Math.min((t - start) / 900, 1);
      setShown(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return value == null ? "–" : format(shown);
}

// diff = percentage difference ((asking - predicted) / predicted) * 100
// Within +-10% => Yellow (around estimate)
// Below -10% => Blue (below estimate)
// Above +10% => Red (above estimate)
export function PriceMeter({ diff }) {
  const clamped = Math.max(-30, Math.min(30, diff));
  const angle = (clamped / 30) * 78;

  let zone = "yellow";
  let needleColor = "#eab308";
  let label = "Around the estimate (fair range)";

  if (diff < -10) {
    zone = "blue";
    needleColor = "#2563eb";
    label = "Below the estimate (lower asking price)";
  } else if (diff > 10) {
    zone = "red";
    needleColor = "#dc2626";
    label = "Above the estimate (higher asking price)";
  }

  return (
    <figure className={`price-meter zone-${zone}`}>
      <svg viewBox="0 0 220 120" role="img" aria-label={label}>
        {/* Blue arc: Below estimate (left) */}
        <path
          d="M 24 106 A 86 86 0 0 1 68 31"
          fill="none"
          stroke="#2563eb"
          strokeWidth="18"
          strokeLinecap="butt"
        />
        {/* Yellow arc: Around estimate (middle) */}
        <path
          d="M 68 31 A 86 86 0 0 1 152 31"
          fill="none"
          stroke="#eab308"
          strokeWidth="18"
          strokeLinecap="butt"
        />
        {/* Red arc: Above estimate (right) */}
        <path
          d="M 152 31 A 86 86 0 0 1 196 106"
          fill="none"
          stroke="#dc2626"
          strokeWidth="18"
          strokeLinecap="butt"
        />
        <g
          className="price-needle"
          style={{ transform: `rotate(${angle}deg)` }}
        >
          <polygon points="107,106 110,32 113,106" fill={needleColor} />
        </g>
        <circle cx="110" cy="106" r="9" fill="#0f172a" stroke="#f8fafc" strokeWidth="2.5" />
      </svg>
      <figcaption className="price-meter-label">{label}</figcaption>
    </figure>
  );
}
