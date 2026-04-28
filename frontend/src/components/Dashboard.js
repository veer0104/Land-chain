import React, { useEffect, useState } from "react";
import { getAllProperties } from "../utils/blockchain";

export default function Dashboard({ account, isAdmin, setActivePage }) {
 const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
  });

  useEffect(() => {
    getAllProperties()
      .then((props) => {
        const approved = props.filter((p) => p.status === 1).length;
        const pending = props.filter((p) => p.status === 0).length;
        const rejected = props.filter((p) => p.status === 2).length;

        setStats({
          total: props.length,
          approved,
          pending,
          rejected,
        });
      })
      .catch(() => {});
  }, []);

  return (
    <div>
      <div className="dashboard-header">
        <h1>
          Blockchain Land <span>Registry</span>
        </h1>
        <p>Secure · Transparent · Immutable — Powered by Ethereum</p>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-label">Total Properties</div>
          <div className="stat-value yellow">{stats.total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Approved</div>
          <div className="stat-value green">{stats.approved}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Approval</div>
          <div className="stat-value red">{stats.pending}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Rejected</div>
          <div className="stat-value red">{stats.rejected}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Network</div>
          <div className="stat-value" style={{ fontSize: "18px", paddingTop: "6px" }}>
            Sepolia / Local
          </div>
        </div>
      </div>

      <div style={{ marginBottom: "12px" }}>
        <div className="card-title">Quick Actions</div>
      </div>
      <div className="quick-actions">
        <div className="quick-action-card" onClick={() => setActivePage("properties")}>
          <div className="qa-icon">🗺️</div>
          <div className="qa-title">Browse Properties</div>
          <div className="qa-desc">View all registered land records</div>
        </div>
        {account ? (
          <>
            <div className="quick-action-card" onClick={() => setActivePage("register")}>
              <div className="qa-icon">📋</div>
              <div className="qa-title">Register Property</div>
              <div className="qa-desc">Add a new land record to the blockchain</div>
            </div>
            <div className="quick-action-card" onClick={() => setActivePage("mine")}>
              <div className="qa-icon">🏠</div>
              <div className="qa-title">My Properties</div>
              <div className="qa-desc">View and manage your land records</div>
            </div>
          </>
        ) : (
          <div className="quick-action-card" style={{ cursor: "default" }}>
            <div className="qa-icon">🦊</div>
            <div className="qa-title">Connect MetaMask</div>
            <div className="qa-desc">Connect your wallet to register & manage properties</div>
          </div>
        )}
        {isAdmin && (
          <div className="quick-action-card" onClick={() => setActivePage("admin")}>
            <div className="qa-icon">⚙️</div>
            <div className="qa-title">Admin Panel</div>
            <div className="qa-desc">Approve pending property registrations</div>
          </div>
        )}
      </div>

      <div className="section-gap">
        <div className="card">
          <div className="card-title" style={{ marginBottom: "16px" }}>How It Works</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px,1fr))", gap: "16px" }}>
            {[
              { step: "01", title: "Connect Wallet", desc: "Use MetaMask to authenticate securely on Ethereum" },
              { step: "02", title: "Upload Document", desc: "Your land document is stored on IPFS (decentralized)" },
              { step: "03", title: "Register On-Chain", desc: "Property details & IPFS hash are written to Ethereum" },
              { step: "04", title: "Admin Approval", desc: "Admin verifies and approves the property record" },
              { step: "05", title: "Transfer Ownership", desc: "Securely transfer land ownership to any address" },
            ].map((item) => (
              <div key={item.step} style={{ padding: "16px", background: "var(--surface2)", borderRadius: "4px", border: "1px solid var(--border)" }}>
                <div style={{ fontFamily: "var(--mono)", fontSize: "10px", color: "var(--accent)", letterSpacing: "2px", marginBottom: "6px" }}>
                  STEP {item.step}
                </div>
                <div style={{ fontWeight: "700", fontSize: "14px", marginBottom: "4px" }}>{item.title}</div>
                <div style={{ fontFamily: "var(--mono)", fontSize: "11px", color: "var(--text-dim)" }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
