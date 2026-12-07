import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Card from "./Card";
import { retentionData } from "../data";

export default function Retention() {
  return (
    <Card className="retention-card">
      <div className="card-heading">
        <div>
          <div className="section-kicker">CUSTOMER HEALTH</div>
          <h2>Retention</h2>
        </div>
        <span className="retention-period">Jan — Jun</span>
      </div>
      <div className="retention-summary">
        <strong>42%</strong>
        <span>+6.4% <i>vs last period</i></span>
      </div>
      <div className="retention-chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={retentionData} margin={{ top: 12, right: 12, left: -24, bottom: 0 }}>
            <defs>
              <pattern id="retention-stripes" width="7" height="7" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
                <rect width="7" height="7" fill="#fff5fa" />
                <rect width="1" height="7" fill="#fce2ef" />
              </pattern>
            </defs>
            <CartesianGrid vertical horizontal={false} stroke="url(#retention-stripes)" strokeWidth={8} />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#999", fontSize: 10 }} dy={8} />
            <YAxis domain={[0, 50]} hide />
            <Tooltip
              cursor={{ stroke: "#eadfe5", strokeDasharray: "3 3" }}
              contentStyle={{ borderRadius: 10, border: "1px solid #eee", fontSize: 12, boxShadow: "0 6px 20px #11111112" }}
              formatter={(value) => [`${value}%`, "Retention"]}
            />
            <Line
              type="stepAfter"
              dataKey="rate"
              stroke="#e6187a"
              strokeWidth={2.5}
              dot={{ r: 3, fill: "#fff", stroke: "#e6187a", strokeWidth: 2 }}
              activeDot={{ r: 5, fill: "#e6187a", stroke: "#fff", strokeWidth: 2 }}
              isAnimationActive
              animationDuration={700}
            />
          </LineChart>
        </ResponsiveContainer>
        <span className="peak-marker">42%<i /></span>
      </div>
    </Card>
  );
}
