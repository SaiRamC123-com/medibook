import { useState } from "react";
import { ArrowUpRight, CalendarDays, ChevronDown, Plus } from "lucide-react";

type PageHeaderProps = {
  onAddWidget: () => void;
};

export default function PageHeader({ onAddWidget }: PageHeaderProps) {
  const [frequency, setFrequency] = useState("Daily");

  return (
    <header className="page-header">
      <div className="title-wrap">
        <div className="eyebrow">MONDAY, JULY 31, 2024</div>
        <div className="title-line">
          <h1>Overview</h1>
          <button className="round-link" aria-label="Open overview details" type="button">
            <ArrowUpRight size={17} />
          </button>
        </div>
      </div>
      <div className="header-controls">
        <button className="date-range" type="button">
          <CalendarDays size={15} />
          <span>Jan 01 – Jul 31</span>
        </button>
        <span className="compare-label">compared to</span>
        <button className="date-range compare-range" type="button">
          <CalendarDays size={15} />
          <span>Aug 01 – Dec 31</span>
        </button>
        <label className="select-control">
          <select
            aria-label="Chart frequency"
            value={frequency}
            onChange={(event) => setFrequency(event.target.value)}
          >
            <option>Daily</option>
            <option>Weekly</option>
            <option>Monthly</option>
          </select>
          <ChevronDown size={14} />
        </label>
        <button className="add-widget" type="button" onClick={onAddWidget}>
          <Plus size={16} />
          <span>Add widget</span>
        </button>
      </div>
    </header>
  );
}
