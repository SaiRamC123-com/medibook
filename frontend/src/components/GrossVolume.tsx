import Card from "./Card";
import { volumeSources } from "../data";
import { ArrowUpRight, ChevronDown } from "lucide-react";

export default function GrossVolume() {
  return (
    <Card className="volume-card">
      <div className="card-heading">
        <div>
          <div className="section-kicker">THIS PERIOD</div>
          <h2>Gross volume</h2>
        </div>
        <button className="period-pill" type="button">7 months <ChevronDown size={13} /></button>
      </div>
      <div className="volume-total">
        <strong>$41,540</strong>
        <span className="growth-badge"><ArrowUpRight size={13} /> 15%</span>
      </div>
      <div className="volume-bars">
        {volumeSources.map((source) => (
          <div className="volume-row" key={source.label}>
            <div className="volume-labels">
              <span><i style={{ backgroundColor: source.color }} />{source.label}</span>
              <strong>${source.value.toLocaleString("en-US")}</strong>
            </div>
            <div className="volume-track">
              <span
                className="volume-fill"
                style={{
                  width: `${(source.value / 41540) * 100}%`,
                  backgroundColor: source.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="volume-footer">
        <span><i className="legend-dot green-dot" />Compared to last period</span>
        <span>+15.2%</span>
      </div>
    </Card>
  );
}
