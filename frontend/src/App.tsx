import { useState } from "react";
import { Check, MoreHorizontal } from "lucide-react";
import Navbar from "./components/Navbar";
import PageHeader from "./components/PageHeader";
import PaymentsFunnel from "./components/PaymentsFunnel";
import GrossVolume from "./components/GrossVolume";
import Retention from "./components/Retention";
import DotStatCard, { customerDots, transactionDots } from "./components/DotStatCard";
import InsightCard from "./components/InsightCard";

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const handleAddWidget = () => {
    setNotice("Widget library is coming soon");
    window.setTimeout(() => setNotice(""), 2600);
  };

  return (
    <main className="page-shell">
      <Navbar />
      <PageHeader onAddWidget={handleAddWidget} />
      <div className="dashboard-grid">
        <div className="left-dashboard">
          <PaymentsFunnel />
          <div className="bottom-stats">
            <Retention />
            <div className="dot-stats">
              <DotStatCard
                title="TRANSACTIONS"
                highlight="Peak: Wed"
                value="106k"
                change="+34,002 vs last period"
                color="#16a32a"
                dots={transactionDots}
              />
              <DotStatCard
                title="CUSTOMERS"
                highlight="Highest: Thu"
                value="1,284"
                change="+320 vs last period"
                color="#1457e6"
                dots={customerDots}
              />
            </div>
          </div>
        </div>
        <aside className="right-dashboard">
          <GrossVolume />
          <InsightCard />
        </aside>
      </div>
      <div className="dashboard-footer">
        <span><i /> All systems operational</span>
        <span>Data updated just now</span>
      </div>
      <div className="widget-menu-anchor">
        <button
          type="button"
          aria-label="Dashboard actions"
          className="floating-menu-button"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <Check size={17} /> : <MoreHorizontal size={19} />}
        </button>
        {menuOpen && (
          <div className="floating-menu">
            <button type="button" onClick={() => { handleAddWidget(); setMenuOpen(false); }}>Add a widget</button>
            <button type="button" onClick={() => { setNotice("Dashboard link copied"); setMenuOpen(false); window.setTimeout(() => setNotice(""), 2600); }}>Copy dashboard link</button>
            <button type="button" onClick={() => { setNotice("Your dashboard is up to date"); setMenuOpen(false); window.setTimeout(() => setNotice(""), 2600); }}>Refresh data</button>
          </div>
        )}
      </div>
      {notice && <div className="toast" role="status">{notice}</div>}
    </main>
  );
}
