import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getMyProperties, transferOwnership, shortenAddress } from "../utils/blockchain";
import { getIPFSUrl } from "../utils/ipfs";

export default function MyProperties({ account, onViewHistory }) {
const [properties, setProperties] = useState([]);
const [loading, setLoading] = useState(true);
const [transferInputs, setTransferInputs] = useState({});
const [transferring, setTransferring] = useState({});

const load = async () => {
setLoading(true);
try {
const props = await getMyProperties();
setProperties(props);
} catch {
toast.error("Failed to load properties");
} finally {
setLoading(false);
}
};

useEffect(() => {
if (account) load();
}, [account]);

const handleTransfer = async (id) => {
const newOwner = transferInputs[id];
if (!newOwner) return toast.error("Enter a wallet address");

```
setTransferring((t) => ({ ...t, [id]: true }));

try {
  await transferOwnership(id, newOwner);
  toast.success("Ownership transferred!");
  load();
} catch (e) {
  toast.error(e.reason || e.message);
} finally {
  setTransferring((t) => ({ ...t, [id]: false }));
}
```

};

if (!account) {
return ( <div className="connect-prompt"> <h2>Wallet Not Connected</h2> <p>Connect MetaMask to view your properties.</p> </div>
);
}

if (loading) {
return ( <div> <h2 className="page-title">My Properties</h2> <div className="empty-state">
<span className="loading-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} /> </div> </div>
);
}

return ( <div> <h2 className="page-title">My Properties</h2> <p className="page-subtitle">
{properties.length} properties owned by {shortenAddress(account)} </p>

```
  {properties.length === 0 ? (
    <div className="empty-state">
      <div className="empty-icon">🏠</div>
      <p>You don't own any properties yet.<br />Register one to get started.</p>
    </div>
  ) : (
    <div className="property-grid">
      {properties.map((p) => (
        <div className="property-card" key={p.id}>
          <div className="prop-id">PROPERTY #{p.id}</div>
          <div className="prop-location">{p.location}</div>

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
              <div className="value" style={{ fontSize: "10px" }}>
                {p.timestamp}
              </div>
            </div>

            <div className="prop-meta-item">
              <div className="label">Status</div>
              <div className="value">
                <span
                  className={`status-badge ${
                    p.status === 1
                      ? "approved"
                      : p.status === 2
                      ? "rejected"
                      : "pending"
                  }`}
                >
                  <span className="status-dot" />
                  {p.status === 1
                    ? "APPROVED"
                    : p.status === 2
                    ? "REJECTED"
                    : "PENDING"}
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

            {getIPFSUrl(p.ipfsHash) && (
              <a
                href={getIPFSUrl(p.ipfsHash)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
              >
                📄 Document
              </a>
            )}
          </div>

          {/* ✅ Transfer (ONLY if approved) */}
          {p.status === 1 && (
            <div style={{ marginTop: "12px" }}>
              <label>Transfer Ownership</label>
              <div className="transfer-form">
                <input
                  value={transferInputs[p.id] || ""}
                  onChange={(e) =>
                    setTransferInputs((t) => ({
                      ...t,
                      [p.id]: e.target.value,
                    }))
                  }
                  placeholder="Recipient 0x address..."
                />
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleTransfer(p.id)}
                  disabled={transferring[p.id]}
                >
                  {transferring[p.id] ? (
                    <span className="loading-spinner" />
                  ) : (
                    "Transfer"
                  )}
                </button>
              </div>
            </div>
          )}

          {/* ⏳ Pending */}
          {p.status === 0 && (
            <div className="status-info pending">
              ⏳ Awaiting admin approval before transfers are enabled
            </div>
          )}

          {/* ❌ Rejected */}
          {p.status === 2 && (
            <div className="status-info rejected">
              ❌ Property rejected by admin
            </div>
          )}
        </div>
      ))}
    </div>
  )}
</div>


);
}
