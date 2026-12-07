import { useState } from "react";
import Card from "./Card";
import { funnelStages } from "../data";
import { ChevronDown, Sparkles } from "lucide-react";

const chart = { width: 720, height: 245, left: 44, right: 12, top: 28, bottom: 42 };
const minValue = 30000;
const maxValue = 70000;
const plotHeight = chart.height - chart.top - chart.bottom;
const plotWidth = chart.width - chart.left - chart.right;
const xAt = (index: number) => chart.left + (plotWidth / funnelStages.length) * (index + 0.5);
const yAt = (value: number) =>
  chart.top + ((maxValue - value) / (maxValue - minValue)) * plotHeight;
const barWidth = 66;

export default function PaymentsFunnel() {
  const [hovered, setHovered] = useState<number | null>(null);
  const [exploreOpen, setExploreOpen] = useState(true);
  const [query, setQuery] = useState("");

  return (
    <Card className="funnel-card">
      <div className="card-heading">
        <div>
          <div className="section-kicker">PAYMENT FLOW</div>
          <h2>Payments funnel</h2>
        </div>
        <div className="period-pill"><span /> Last 7 months <ChevronDown size={13} /></div>
      </div>
      <div className="funnel-scroll">
        <svg
          className="funnel-svg"
          viewBox={`0 0 ${chart.width} ${chart.height}`}
          role="img"
          aria-label="Payment funnel showing transaction volumes from initiated to completed"
        >
          <defs>
            <pattern id="funnel-stripes" width="7" height="7" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
              <rect width="7" height="7" fill="#eaf0ff" />
              <rect width="2.2" height="7" fill="#1457e6" />
            </pattern>
            <linearGradient id="connector-fade" x1="0" x2="1">
              <stop offset="0" stopColor="#1457e6" stopOpacity=".20" />
              <stop offset="1" stopColor="#1457e6" stopOpacity=".04" />
            </linearGradient>
          </defs>
          {[30000, 40000, 50000, 60000, 70000].map((tick) => (
            <g key={tick}>
              <line x1={chart.left} x2={chart.width - chart.right} y1={yAt(tick)} y2={yAt(tick)} className="chart-gridline" />
              <text x={chart.left - 10} y={yAt(tick) + 4} textAnchor="end" className="axis-label">
                {tick / 1000}k
              </text>
            </g>
          ))}
          {funnelStages.slice(0, -1).map((stage, index) => {
            const next = funnelStages[index + 1];
            const stageTop = yAt(stage.value);
            const nextTop = yAt(next.value);
            return (
              <polygon
                key={`${stage.label}-connector`}
                points={`${xAt(index) + barWidth / 2},${stageTop} ${xAt(index + 1) - barWidth / 2},${nextTop} ${xAt(index + 1) - barWidth / 2},${yAt(minValue)} ${xAt(index) + barWidth / 2},${yAt(minValue)}`}
                fill="url(#connector-fade)"
                className="funnel-connector"
              />
            );
          })}
          {funnelStages.map((stage, index) => {
            const barTop = yAt(stage.value);
            const previous = funnelStages[index - 1];
            const conversion = previous ? (stage.value / previous.value) * 100 : 100;
            const dropoff = 100 - conversion;
            const selected = hovered === index;
            const faded = hovered !== null && !selected;
            return (
              <g
                key={stage.label}
                className={`funnel-stage ${faded ? "is-faded" : ""}`}
                onMouseEnter={() => setHovered(index)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(index)}
                onBlur={() => setHovered(null)}
                tabIndex={0}
                role="button"
                aria-label={`${stage.label.replace("\n", " ")}: ${stage.shortValue} transactions`}
              >
                <rect
                  x={xAt(index) - barWidth / 2}
                  y={barTop}
                  width={barWidth}
                  height={yAt(minValue) - barTop}
                  rx="9"
                  fill={selected ? "#1457e6" : "url(#funnel-stripes)"}
                  className="funnel-bar"
                />
                <text x={xAt(index)} y={barTop - 9} textAnchor="middle" className="bar-value">
                  {stage.shortValue}
                </text>
                <text x={xAt(index)} y={chart.height - 21} textAnchor="middle" className="stage-label">
                  {stage.label.split("\n").map((line, lineIndex) => (
                    <tspan key={line} x={xAt(index)} dy={lineIndex ? 12 : 0}>{line}</tspan>
                  ))}
                </text>
                {selected && (
                  <foreignObject x={Math.min(xAt(index) - 74, chart.width - 156)} y={Math.max(barTop - 78, 4)} width="148" height="70" className="tooltip-host">
                    <div className="funnel-tooltip">
                      <strong>{stage.shortValue} transactions</strong>
                      <span><i>Conversion</i><b>{conversion.toFixed(1)}%</b></span>
                      <span><i>Drop-off</i><b>{dropoff.toFixed(1)}%</b></span>
                    </div>
                  </foreignObject>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <button
        className="explore-toggle"
        type="button"
        aria-expanded={exploreOpen}
        onClick={() => setExploreOpen((open) => !open)}
      >
        <span className="explore-icon"><Sparkles size={14} /></span>
        <span>What would you like to explore next?</span>
        <ChevronDown className={exploreOpen ? "rotate-chevron" : ""} size={15} />
      </button>
      {exploreOpen && (
        <form className="explore-input" onSubmit={(event) => event.preventDefault()}>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Explore payment analytics"
            placeholder="Ask a question about your payments..."
          />
          <span className="query-tag">/successful payments</span>
          <button type="submit" aria-label="Submit exploration">↗</button>
        </form>
      )}
    </Card>
  );
}
