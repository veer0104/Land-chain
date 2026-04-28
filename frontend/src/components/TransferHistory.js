import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  getTransferHistory,
  getProperty,
  getActionHistory,
  shortenAddress
} from "../utils/blockchain";

export default function TransferHistory({ propertyId }) {
  const [history, setHistory] = useState([]);
  const [actions, setActions] = useState([]);
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!propertyId) return;

    setLoading(true);

    Promise.all([
      getTransferHistory(propertyId),
      getProperty(propertyId),
      getActionHistory(propertyId),
    ])
      .then(([h, p, a]) => {
        setHistory(h);
        setProperty(p);
        setActions(a);
      })
      .catch(() => toast.error("Failed to load history"))
      .finally(() => setLoading(false));
  }, [propertyId]);

  const getStatusLabel = (status) => {
    if (status === 0) return "PENDING";
    if (status === 1) return "APPROVED";
    if (status === 2) return "REJECTED";
    if (status === 3) return "REVOKED";
  };

  if (!propertyId) return (
    <div className="empty-state">
      <div className="empty-icon">📜</div>
      <p>No property selected.</p>
    </div>
  );

  return (
    <div>
      <h2 className="page-title">Transfer History</h2>
      <p className="page-subtitle">On-chain timeline for Property #{propertyId}</p>

      {/* PROPERTY DETAILS */}
      {property && (
        <div className="card" style={{ marginBottom: "20px" }}>
          <div className="card-header">
            <span className="card-title">Property Details</span>
            <span className="status-badge">
              {getStatusLabel(property.status)}
            </span>
          </div>

          <div className="prop-meta">
            <div className="prop-meta-item">
              <div className="label">Location</div>
              <div className="value">{property.location}</div>
            </div>
            <div className="prop-meta-item">
              <div className="label">Owner</div>
              <div className="value">{shortenAddress(property.owner)}</div>
            </div>
            <div className="prop-meta-item">
              <div className="label">Type</div>
              <div className="value">{property.propertyType}</div>
            </div>
            <div className="prop-meta-item">
              <div className="label">Area</div>
              <div className="value">{property.area.toLocaleString()} m²</div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="empty-state">
          <span className="loading-spinner" />
        </div>
      ) : (
        <div className="card">
          <div className="card-header">
            <span className="card-title">Full Timeline</span>
          </div>

          {/* 🔥 TIMELINE UI */}
          <div className="timeline">

            {/* 🟡 REGISTRATION */}
            {property && (
              <div className="timeline-item">
                <div className="timeline-dot" />
                <div className="timeline-content">
                  <div className="timeline-title">REGISTERED</div>
                  <div className="timeline-message">
                    Owner: {shortenAddress(property.owner)}
                  </div>
                  <div className="timeline-time">
                    {property.timestamp}
                  </div>
                </div>
              </div>
            )}

            {/* 🟢 ADMIN ACTIONS */}
            {actions.map((a, i) => (
              <div key={i} className="timeline-item">
                <div className="timeline-dot" />
                <div className="timeline-content">
                  <div className="timeline-title">{a.action}</div>
                  <div className="timeline-message">{a.remark}</div>
                  <div className="timeline-time">{a.timestamp}</div>
                </div>
              </div>
            ))}

            {/* 🔵 TRANSFERS */}
            {history.map((h, i) => (
              <div key={i} className="timeline-item">
                <div className="timeline-dot" />
                <div className="timeline-content">
                  <div className="timeline-title">TRANSFER #{i + 1}</div>
                  <div className="timeline-message">
                    {shortenAddress(h.from)} → {shortenAddress(h.to)}
                  </div>
                  <div className="timeline-time">{h.timestamp}</div>
                </div>
              </div>
            ))}

            {/* EMPTY */}
            {history.length === 0 && actions.length === 0 && (
              <p style={{ color: "gray" }}>
                No actions or transfers yet.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}