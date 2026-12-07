import { useState } from "react";
import type { ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";

type CardProps = {
  children: ReactNode;
  className?: string;
};

export default function Card({ children, className = "" }: CardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  return (
    <section className={`card ${className}`}>
      {children}
      <div className="card-menu-wrap">
        <button
          className="card-menu"
          type="button"
          aria-label="Open widget options"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <MoreHorizontal size={19} strokeWidth={2} />
        </button>
        {menuOpen && (
          <div className="card-options">
            <button type="button" onClick={() => setPinned((value) => !value)}>
              {pinned ? "Unpin widget" : "Pin widget"}
            </button>
            <button type="button" onClick={() => { setShowDetails((value) => !value); setMenuOpen(false); }}>
              {showDetails ? "Hide details" : "About this widget"}
            </button>
          </div>
        )}
      </div>
      {pinned && <span className="pinned-label">Pinned</span>}
      {showDetails && (
        <div className="widget-details">
          Analytics for this widget are based on the selected reporting period.
          <button type="button" aria-label="Close widget details" onClick={() => setShowDetails(false)}>×</button>
        </div>
      )}
    </section>
  );
}
