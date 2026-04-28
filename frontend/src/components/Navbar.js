import React from "react";
import { shortenAddress } from "../utils/blockchain";

export default function Navbar({ account, isAdmin, activePage, setActivePage, onConnect, theme, toggleTheme }) {
  return (
    <nav className="navbar">
      <div className="navbar-logo">
        ⬡ Land<span>Chain</span>
      </div>

      <div className="nav-links">
        <button
          className={`nav-btn ${activePage === "dashboard" ? "active" : ""}`}
          onClick={() => setActivePage("dashboard")}
        >
          Dashboard
        </button>
        <button
          className={`nav-btn ${activePage === "properties" ? "active" : ""}`}
          onClick={() => setActivePage("properties")}
        >
          All Properties
        </button>
        {account && (
          <>
            <button
              className={`nav-btn ${activePage === "register" ? "active" : ""}`}
              onClick={() => setActivePage("register")}
            >
              Register
            </button>
            <button
              className={`nav-btn ${activePage === "mine" ? "active" : ""}`}
              onClick={() => setActivePage("mine")}
            >
              My Properties
            </button>
          </>
        )}
        {isAdmin && (
          <button
            className={`nav-btn admin-btn ${activePage === "admin" ? "active" : ""}`}
            onClick={() => setActivePage("admin")}
          >
            ⚑ Admin
          </button>
        )}
      </div>

      <div className="wallet-section">
        {isAdmin && <span className="admin-badge">ADMIN</span>}
        {account ? (
          <span className="wallet-address">
            {shortenAddress(account)}
          </span>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={onConnect}>
            Connect Wallet
          </button>
        )}
      </div>
      {/*
        <button onClick={toggleTheme} className="btn btn-sm">
          {theme === "dark" ? "🌞 Light" : "🌙 Dark"}
        </button>
      */}
    </nav>
  );
}
