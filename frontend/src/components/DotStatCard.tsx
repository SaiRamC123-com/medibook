import { useState } from "react";
import Card from "./Card";
import { customerDots, transactionDots } from "../data";

type DotStatCardProps = {
  title: string;
  value: string;
  highlight: string;
  change: string;
  color: string;
  dots: number[];
};

function DotChart({ dots, color }: { dots: number[]; color: string }) {
  const [activeDot, setActiveDot] = useState<number | null>(null);
  const columns = 32;
  const rows = 10;
  const cellWidth = 7.5;
  const cellHeight = 7.2;
  const maxLevel = Math.max(...dots);
  return (
    <svg className="dot-chart" viewBox={`0 0 ${columns * cellWidth} ${rows * cellHeight}`} role="img" aria-label="Daily activity dot chart">
      {dots.map((level, index) => {
        const col = index % columns;
        const filled = Math.max(2, Math.round((level / maxLevel) * rows));
        return Array.from({ length: filled }, (_, dotIndex) => {
          const cx = col * cellWidth + cellWidth / 2;
          const cy = (rows - 1 - dotIndex) * cellHeight + cellHeight / 2;
          const dotId = `${index}-${dotIndex}`;
          return (
            <circle
              key={dotId}
              cx={cx}
              cy={cy}
              r={activeDot === index ? 2.7 : 2}
              fill={color}
              opacity={activeDot === null || activeDot === index ? 0.9 : 0.4}
              className="activity-dot"
              onMouseEnter={() => setActiveDot(index)}
              onMouseLeave={() => setActiveDot(null)}
            />
          );
        });
      })}
    </svg>
  );
}

export default function DotStatCard({ title, value, highlight, change, color, dots }: DotStatCardProps) {
  return (
    <Card className="dot-stat-card">
      <div className="card-heading compact-heading">
        <div>
          <div className="section-kicker">{title}</div>
          <h2>{highlight}</h2>
        </div>
      </div>
      <div className="dot-stat-number">{value}</div>
      <DotChart dots={dots} color={color} />
      <div className="dot-stat-footer">
        <span><i style={{ backgroundColor: color }} />{change}</span>
        <span className="week-label">Mon — Sun</span>
      </div>
    </Card>
  );
}

export { customerDots, transactionDots };
