import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getAllProperties, approveProperty, rejectProperty, revokeProperty, shortenAddress } from "../utils/blockchain";

export default function AdminPanel({ account }) {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState({});
  const [filter, setFilter] = useState("pending");
  const [approveInputs, setApproveInputs] = useState({});
  const [rejectInputs, setRejectInputs] = useState({});
  const [revokeInputs, setRevokeInputs] = useState({});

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

  const handleApprove = async (id) => {
    const remark = approveInputs[id];

    if (!remark) {
      return toast.error("Please enter approval remark");
    }

    setApproving((a) => ({ ...a, [id]: true }));

    try {
      await approveProperty(id, remark);
      toast.success(`Property #${id} approved!`);
      load();
    } catch (e) {
      toast.error(e.reason || e.message);
    } finally {
      setApproving((a) => ({ ...a, [id]: false }));
    }
  };

  const handleReject = async (id) => {
    const reason = rejectInputs[id];

    if (!reason) {
      return toast.error("Please enter rejection reason");
    }

    try {
      await rejectProperty(id, reason);
      toast.success(`Property #${id} rejected!`);
      load();
    } catch (e) {
      toast.error(e.reason || e.message);
    }
  };

  const handleRevoke = async (id) => {
    const remark = revokeInputs[id];
    if (!remark) return toast.error("Enter revoke reason");

    try {
      await revokeProperty(id, remark);
      toast.success(`Property #${id} revoked!`);
      load();
    } catch (e) {
      toast.error(e.reason || e.message);
    }
  };

  const filtered = properties.filter((p) => {
    if (filter === "pending") return p.status === 0;
    if (filter === "approved") return p.status === 1;
    return true;
  });

  return (
    <div>
      <h2 className="page-title">Admin Panel</h2>
      <p className="page-subtitle">Manage and approve property registrations</p>

      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        {["all", "pending", "approved"].map((f) => (
          <button
            key={f}
            className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {f === "pending" && ` (${properties.filter(p => p.status === 0).length})`}
          </button>
        ))}
        <button className="btn btn-secondary btn-sm" onClick={load} style={{ marginLeft: "auto" }}>
          ↻ Refresh
        </button>
      </div>

      {loading ? (
        <div className="empty-state">
          <span className="loading-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">{filter === "pending" ? "✅" : "🗂️"}</div>
          <p>{filter === "pending" ? "No pending approvals." : "No properties found."}</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Location</th>
                <th>Owner</th>
                <th>Type</th>
                <th>Area</th>
                <th>Registered</th>
                <th>Status</th>
                <th>Document</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>#{p.id}</td>
                  <td style={{ maxWidth: "180px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {p.location}
                  </td>
                  <td>
                    <span style={{ color: "var(--accent)" }}>{shortenAddress(p.owner)}</span>
                  </td>
                  <td>{p.propertyType}</td>
                  <td>{p.area.toLocaleString()} m²</td>
                  <td style={{ fontSize: "10px" }}>{p.timestamp}</td>
                  <td>
                    <span className={`status-badge ${
                      p.status === 1 ? "approved" : p.status === 2 ? "rejected" : "pending"
                    }`}>
                      <span className="status-dot" />
                      {p.status === 0 && "PENDING"}
                      {p.status === 1 && "APPROVED"}
                      {p.status === 2 && "REJECTED"}
                    </span>
                  </td>
                  <td>
                    {p.ipfsHash && !p.ipfsHash.startsWith("QmMock") ? (
                      <a
                        href={`https://gateway.pinata.cloud/ipfs/${p.ipfsHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm"
                      >
                        📄 View
                      </a>
                    ) : (
                      <span style={{ fontSize: "10px", color: "var(--text-dim)" }}>
                        No Document
                      </span>
                    )}
                  </td>
                  <td>
                    {/* 🟡 PENDING */}
                    {p.status === 0 && (
                      <>
                        <input
                          placeholder="Approve remark"
                          value={approveInputs[p.id] || ""}
                          onChange={(e) =>
                            setApproveInputs({ ...approveInputs, [p.id]: e.target.value })
                          }
                          style={{ marginBottom: "4px", width: "100%" }}
                        />

                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => handleApprove(p.id)}
                        >
                          ✓ Approve
                        </button>

                        <input
                          placeholder="Reject reason"
                          value={rejectInputs[p.id] || ""}
                          onChange={(e) =>
                            setRejectInputs({ ...rejectInputs, [p.id]: e.target.value })
                          }
                          style={{ marginTop: "6px", width: "100%" }}
                        />

                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleReject(p.id)}
                          style={{ marginTop: "4px" }}
                        >
                          ✗ Reject
                        </button>
                      </>
                    )}

                    {/* 🟢 APPROVED */}
                    {p.status === 1 && (
                      <>
                        <span style={{ color: "green" }}>Approved</span>

                        <input
                          placeholder="Revoke reason"
                          value={revokeInputs[p.id] || ""}
                          onChange={(e) =>
                            setRevokeInputs({ ...revokeInputs, [p.id]: e.target.value })
                          }
                          style={{ marginTop: "6px", width: "100%" }}
                        />

                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleRevoke(p.id)}
                          style={{ marginTop: "4px" }}
                        >
                          ⛔ Revoke
                        </button>
                      </>
                    )}

                    {/* 🔴 REJECTED */}
                    {p.status === 2 && (
                      <span style={{ color: "red" }}>Rejected</span>
                    )}

                    {/* ⚫ REVOKED */}
                    {p.status === 3 && (
                      <span style={{ color: "gray" }}>Revoked</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
