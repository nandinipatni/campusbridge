import { motion } from "framer-motion";

export default function MatchIndicator({ score, size = "md" }) {
  const color =
    score >= 90 ? "#10b981" :
    score >= 60 ? "#f59e0b" :
    "#f43f5e";

  const label =
    score >= 90 ? "Excellent" :
    score >= 60 ? "Good" :
    "Low";

  const radius = size === "sm" ? 22 : 30;
  const stroke = size === "sm" ? 3 : 4;
  const viewBox = size === "sm" ? "0 0 52 52" : "0 0 68 68";
  const cx = size === "sm" ? 26 : 34;
  const fontSize = size === "sm" ? "10" : "12";

  const circumference = 2 * Math.PI * radius;
  const dash = (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1">
      <svg viewBox={viewBox} width={size === "sm" ? 52 : 68} height={size === "sm" ? 52 : 68}>
        {/* Track */}
        <circle
          cx={cx} cy={cx} r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={stroke}
        />
        {/* Progress */}
        <motion.circle
          cx={cx} cy={cx} r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - dash }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          transform={`rotate(-90 ${cx} ${cx})`}
          style={{ filter: `drop-shadow(0 0 6px ${color}60)` }}
        />
        {/* Score text */}
        <text
          x={cx} y={cx}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={color}
          fontFamily="Syne, sans-serif"
          fontWeight="700"
          fontSize={fontSize}
        >
          {score}%
        </text>
      </svg>
      {size !== "sm" && (
        <span className="text-xs font-medium" style={{ color }}>{label} Match</span>
      )}
    </div>
  );
}
