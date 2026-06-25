
import { useState } from "react";
import { FaStar } from "react-icons/fa";

export default function StarRating({ value = 0, onChange, readonly = false, size = 14, showValue = false }) {
  const [hover, setHover] = useState(0);
  const display = hover || value;

  return (
    <div
      style={{ display: "inline-flex", alignItems: "center", gap: 2 }}
      onMouseLeave={() => !readonly && setHover(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => !readonly && onChange && onChange(star)}
          onMouseEnter={() => !readonly && setHover(star)}
          aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
          style={{
            background: "none",
            border: "none",
            padding: 1,
            cursor: readonly ? "default" : "pointer",
            color: star <= display ? "#f59e0b" : "#e5e7eb",
            fontSize: size,
            lineHeight: 1,
            transition: "color 0.1s, transform 0.1s",
            transform: !readonly && hover === star ? "scale(1.25)" : "scale(1)",
          }}
        >
          <FaStar />
        </button>
      ))}
      {showValue && value > 0 && (
        <span style={{ fontSize: size * 0.8, color: "#6b7280", marginLeft: 4, fontWeight: 600 }}>
          {Number(value).toFixed(1)}
        </span>
      )}
    </div>
  );
}