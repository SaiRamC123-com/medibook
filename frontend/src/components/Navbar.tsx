import { useState } from "react";
import {
  Bell,
  ChevronDown,
  Command,
  CreditCard,
  Search,
} from "lucide-react";

const links = [
  "Home",
  "Payments",
  "Balances",
  "Customers",
  "Products",
  "Billing",
  "Reports",
  "Connect",
];

export default function Navbar() {
  const [active, setActive] = useState("Home");
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <nav className="navbar" aria-label="Main navigation">
      <a className="brand" href="#" aria-label="Hender home">
        <span className="brand-mark">
          <CreditCard size={17} strokeWidth={2.2} />
        </span>
        <span>Hender</span>
      </a>
      <div className="nav-links">
        {links.map((link) => (
          <button
            key={link}
            className={`nav-link ${active === link ? "active" : ""}`}
            onClick={() => setActive(link)}
            type="button"
          >
            {link}
          </button>
        ))}
      </div>
      <div className="nav-actions">
        <button
          className={`icon-button search-button ${searchOpen ? "selected" : ""}`}
          aria-label="Toggle search"
          type="button"
          onClick={() => setSearchOpen((open) => !open)}
        >
          <Search size={17} />
        </button>
        <button className="icon-button notification-button" aria-label="Notifications" type="button">
          <Bell size={17} />
          <span className="notification-dot" />
        </button>
        <button className="avatar" type="button" aria-label="Open account menu">
          <span>JD</span>
          <ChevronDown size={12} />
        </button>
        {searchOpen && (
          <div className="search-popover">
            <Command size={15} />
            <input autoFocus aria-label="Search dashboard" placeholder="Search anything..." />
            <kbd>ESC</kbd>
          </div>
        )}
      </div>
    </nav>
  );
}
