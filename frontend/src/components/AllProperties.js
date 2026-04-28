import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getAllProperties, transferOwnership, shortenAddress } from "../utils/blockchain";
import { getIPFSUrl } from "../utils/ipfs";

export default function AllProperties({ account, isAdmin, onViewHistory }) {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [transferInputs, setTransferInputs] = useState({});
  const [transferring, setTransferring] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const props = await getAllProperties();
      setProperties(props);
    } catch {
      toast.error("Failed to load properties");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleTransfer = async (id) => {
    const newOwner = transferInputs[id];
    if (!newOwner) return toast.error("Enter a wallet address");

    setTransferring((t) => ({ ...t, [id]: true }));

    try {
      await transferOwnership(id, newOwner);
      toast.success("Ownership transferred!");
      setTransferInputs((t) => ({ ...t, [id]: "" }));
      load();
    } catch (e) {
      toast.error(e.reason || e.message);
    } finally {
      setTransferring((t) => ({ ...t, [id]: false }));
    }
  };

  if (loading) return (
    <div>
      <h2 className="page-title">All Properties</h2>
      <div className="empty-state">
        <span className="loading-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
      </div>
    </div>
  );

  return (
    <div>
      <h2 className="page-title">All Properties</h2>
      <p className="page-subtitle">{properties.length} total records on the blockchain</p>

      {properties.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🗺️</div>
          <p>No properties registered yet.</p>
        </div>
      ) : (
        <div className="property-grid">
          {properties.map((p) => (
            <PropertyCard
              key={p.id}
              property={p}
              account={account}
              isAdmin={isAdmin}
              transferInput={transferInputs[p.id] || ""}
              onTransferInput={(v) => setTransferInputs((t) => ({ ...t, [p.id]: v }))}
              onTransfer={() => handleTransfer(p.id)}
              isTransferring={transferring[p.id]}
              onViewHistory={onViewHistory}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PropertyCard({
  property: p,
  account,
  transferInput,
  onTransferInput,
  onTransfer,
  isTransferring,
  onViewHistory
}) {
  const isOwner = account && account.toLowerCase() === p.owner.toLowerCase();
  const ipfsUrl = getIPFSUrl(p.ipfsHash);

  // ✅ STATUS LABEL
  const getStatusLabel = (status) => {
    if (status === 0) return "PENDING";
    if (status === 1) return "APPROVED";
    if (status === 2) return "REJECTED";
    if (status === 3) return "REVOKED";
  };

  // ✅ STATUS CLASS
  const getStatusClass = (status) => {
    if (status === 1) return "approved";
    if (status === 2) return "rejected";
    if (status === 3) return "revoked";
    return "pending";
  };

  return (
    <div className="property-card">
      <div className="prop-id">PROPERTY #{p.id}</div>
      <div className="prop-location">{p.location}</div>

      <div className="owner-tag">
        Owner: <span>{shortenAddress(p.owner)}</span>
        {isOwner && (
          <span style={{ color: "var(--accent2)", marginLeft: 8 }}>
            (you)
          </span>
        )}
      </div>

      <div className="prop-meta">
        <div className="prop-meta-item">
          <div className="label">Type</div>
          <div className="value">{p.propertyType}</div>
        </div>

        <div className="prop-meta-item">
          <div className="label">Area</div>
          <div className="value">{p.area.toLocaleString()} m²</div>
        </div>

        <div className="prop-meta-item">
          <div className="label">Registered</div>
          <div className="value" style={{ fontSize: "10px" }}>{p.timestamp}</div>
        </div>

        {/* ✅ FIXED STATUS */}
        <div className="prop-meta-item">
          <div className="label">Status</div>
          <div className="value">
            <span className={`status-badge ${getStatusClass(p.status)}`}>
              {getStatusLabel(p.status)}
            </span>
          </div>
        </div>
      </div>

      <div className="prop-actions">
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => onViewHistory(p.id)}
        >
          📜 History
        </button>

        {ipfsUrl && (
          <a
            href={ipfsUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary btn-sm"
          >
            📄 Document
          </a>
        )}
      </div>

      {/* ✅ FIXED TRANSFER LOGIC */}
      {isOwner && p.status === 1 && (
        <div style={{ marginTop: "12px" }}>
          <label>Transfer to Address</label>

          <div className="transfer-form">
            <input
              value={transferInput}
              onChange={(e) => onTransferInput(e.target.value)}
              placeholder="0x..."
            />

            <button
              className="btn btn-danger btn-sm"
              onClick={onTransfer}
              disabled={isTransferring}
            >
              {isTransferring
                ? <span className="loading-spinner" />
                : "Transfer"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}