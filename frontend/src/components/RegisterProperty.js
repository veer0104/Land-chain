import React, { useState } from "react";
import toast from "react-hot-toast";
import { registerProperty } from "../utils/blockchain";
import { uploadToIPFS, getIPFSUrl } from "../utils/ipfs";

export default function RegisterProperty({ account }) {
  const [form, setForm] = useState({
    location: "",
    area: "",
    propertyType: "Residential",
    description: "",
  });
  const [file, setFile] = useState(null);
  const [ipfsHash, setIpfsHash] = useState("");
  const [uploading, setUploading] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [dragover, setDragover] = useState(false);
  const [done, setDone] = useState(false);

  if (!account) {
    return (
      <div className="connect-prompt">
        <h2>Wallet Not Connected</h2>
        <p>Please connect MetaMask to register a property.</p>
      </div>
    );
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileDrop = (e) => {
    e.preventDefault();
    setDragover(false);
    const dropped = e.dataTransfer?.files[0] || e.target.files[0];
    if (dropped) setFile(dropped);
  };

  const handleUploadIPFS = async () => {
    if (!file) return toast.error("Please select a document file first.");
    setUploading(true);
    try {
      const hash = await uploadToIPFS(file, {
        name: `${form.location}_doc`,
        location: form.location,
        propertyType: form.propertyType,
      });
      setIpfsHash(hash);
      toast.success("Document uploaded to IPFS!");
    } catch (e) {
      toast.error("IPFS upload failed: " + e.message);
    } finally {
      setUploading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.location || !form.area) return toast.error("Fill in location and area.");
    if (!ipfsHash) return toast.error("Upload document to IPFS first.");
    if (isNaN(form.area) || Number(form.area) <= 0) return toast.error("Area must be a positive number.");

    setRegistering(true);
    try {
      await registerProperty(form.location, ipfsHash, Number(form.area), form.propertyType);
      toast.success("Property registered on blockchain! 🎉");
      setDone(true);
      setForm({ location: "", area: "", propertyType: "Residential", description: "" });
      setFile(null);
      setIpfsHash("");
    } catch (e) {
      toast.error("Transaction failed: " + (e.reason || e.message));
    } finally {
      setRegistering(false);
    }
  };

  if (done) {
    return (
      <div>
        <h2 className="page-title">Register Property</h2>
        <div className="card" style={{ textAlign: "center", padding: "48px" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>✅</div>
          <h2 style={{ color: "var(--accent2)", marginBottom: "8px" }}>Property Registered!</h2>
          <p style={{ fontFamily: "var(--mono)", fontSize: "12px", color: "var(--text-dim)", marginBottom: "24px" }}>
            Your property is now on the Ethereum blockchain. Awaiting admin approval.
          </p>
          <button className="btn btn-primary" onClick={() => setDone(false)}>
            Register Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="page-title">Register Property</h2>
      <p className="page-subtitle">Add a new land record to the Ethereum blockchain</p>

      <form onSubmit={handleRegister}>
        <div className="card" style={{ marginBottom: "16px" }}>
          <div className="card-header">
            <span className="card-title">Property Details</span>
          </div>
          <div className="form-grid">
            <div className="form-group full">
              <label>Location / Address *</label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Plot 42, Koregaon Park, Pune, Maharashtra"
                required
              />
            </div>
            <div className="form-group">
              <label>Area (sq. meters) *</label>
              <input
                name="area"
                type="number"
                value={form.area}
                onChange={handleChange}
                placeholder="e.g. 1200"
                min="1"
                required
              />
            </div>
            <div className="form-group">
              <label>Property Type</label>
              <select name="propertyType" value={form.propertyType} onChange={handleChange}>
                <option>Residential</option>
                <option>Commercial</option>
                <option>Agricultural</option>
                <option>Industrial</option>
              </select>
            </div>
            <div className="form-group full">
              <label>Description (optional)</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Any additional details about the property..."
              />
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: "16px" }}>
          <div className="card-header">
            <span className="card-title">Document Upload (IPFS)</span>
          </div>

          <div
            className={`file-upload-area ${dragover ? "dragover" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragover(true); }}
            onDragLeave={() => setDragover(false)}
            onDrop={handleFileDrop}
            onClick={() => document.getElementById("doc-upload").click()}
          >
            <input
              id="doc-upload"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              style={{ display: "none" }}
              onChange={handleFileDrop}
            />
            <div className="upload-icon">📄</div>
            {file ? (
              <p style={{ color: "var(--accent2)" }}>✓ {file.name}</p>
            ) : (
              <p>Drop your land document here or click to select<br />(PDF, JPG, PNG)</p>
            )}
          </div>

          {file && !ipfsHash && (
            <div style={{ marginTop: "12px" }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleUploadIPFS}
                disabled={uploading}
              >
                {uploading ? <><span className="loading-spinner" /> Uploading...</> : "⬆ Upload to IPFS"}
              </button>
            </div>
          )}

          {ipfsHash && (
            <div className="ipfs-hash-display">
              ✓ IPFS Hash: {ipfsHash}
              {getIPFSUrl(ipfsHash) && (
                <> · <a href={getIPFSUrl(ipfsHash)} target="_blank" rel="noreferrer" style={{ color: "var(--accent)" }}>View</a></>
              )}
            </div>
          )}
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={registering || !ipfsHash}
        >
          {registering ? <><span className="loading-spinner" /> Submitting Transaction...</> : "⬡ Register on Blockchain"}
        </button>
      </form>
    </div>
  );
}
