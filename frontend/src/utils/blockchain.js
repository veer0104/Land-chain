import { ethers } from "ethers";
import contractData from "./contract.json";

/* global BigInt */

async function switchToHardhat() {
  if (!window.ethereum) return;

  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: "0x539" }],
    });
  } catch (error) {
    if (error.code === 4902) {
      await window.ethereum.request({
        method: "wallet_addEthereumChain",
        params: [{
          chainId: "0x539",
          chainName: "Hardhat Local",
          rpcUrls: ["http://127.0.0.1:8545"],
          nativeCurrency: {
            name: "ETH",
            symbol: "ETH",
            decimals: 18,
          },
        }],
      });
    } else {
      console.error(error);
    }
  }
}

// ---- CONFIG ----
export const CONTRACT_ADDRESS = contractData.address;
export const CONTRACT_ABI = contractData.abi;

// ---- PROVIDER / SIGNER ----
export async function getProvider() {
  if (!window.ethereum) throw new Error("MetaMask not found.");
  await switchToHardhat();
  return new ethers.BrowserProvider(window.ethereum);
}

export async function getSigner() {
  const provider = await getProvider();
  return provider.getSigner();
}

export async function getContract(signerOrProvider = null) {
  if (!signerOrProvider) signerOrProvider = await getSigner();
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signerOrProvider);
}

export async function getReadOnlyContract() {
  const provider = await getProvider();
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
}

// ---- WALLET ----
export async function connectWallet() {
  if (!window.ethereum) throw new Error("MetaMask not installed!");
  const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
  return accounts[0];
}

export async function getCurrentAccount() {
  if (!window.ethereum) return null;
  const accounts = await window.ethereum.request({ method: "eth_accounts" });
  return accounts[0] || null;
}

export async function getAdminAddress() {
  const contract = await getReadOnlyContract();
  return contract.admin();
}

// ---- HELPERS ----
export function shortenAddress(addr) {
  if (!addr) return "";
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function formatTimestamp(ts) {
  if (!ts) return "N/A";
  return new Date(Number(ts) * 1000).toLocaleString();
}

// ---- CONTRACT ACTIONS ----

export async function registerProperty(location, ipfsHash, area, propertyType) {
  const contract = await getContract();
  const tx = await contract.registerProperty(location, ipfsHash, BigInt(area), propertyType);
  await tx.wait();
  return tx;
}

export async function approveProperty(id, remark) {
  const contract = await getContract();
  const tx = await contract.approveProperty(id, remark);
  await tx.wait();
  return tx;
}

export async function rejectProperty(id, reason) {
  const contract = await getContract();
  const tx = await contract.rejectProperty(id, reason);
  await tx.wait();
  return tx;
}

export async function revokeProperty(id, remark) {
  const contract = await getContract();
  const tx = await contract.revokeProperty(id, remark);
  await tx.wait();
  return tx;
}

export async function transferOwnership(id, newOwner) {
  const contract = await getContract();
  const tx = await contract.transferOwnership(id, newOwner);
  await tx.wait();
  return tx;
}

// ---- FETCH DATA ----

export async function getAllProperties() {
  const contract = await getReadOnlyContract();
  const props = await contract.getAllProperties();
  return props.map(formatProperty);
}

export async function getMyProperties() {
  const contract = await getContract();
  const props = await contract.getMyProperties();
  return props.map(formatProperty);
}

export async function getProperty(id) {
  const contract = await getReadOnlyContract();
  const prop = await contract.getProperty(id);
  return formatProperty(prop);
}

export async function getTransferHistory(id) {
  const contract = await getReadOnlyContract();
  const history = await contract.getTransferHistory(id);

  return history.map((h) => ({
    from: h.from,
    to: h.to,
    timestamp: formatTimestamp(h.timestamp),
  }));
}

// ✅ NEW: Admin Action History
export async function getActionHistory(id) {
  const contract = await getReadOnlyContract();
  const history = await contract.getActionHistory(id);

  return history.map((h) => ({
    action: h.action,
    remark: h.remark,
    timestamp: formatTimestamp(h.timestamp),
  }));
}

// ---- FORMATTER ----
function formatProperty(p) {
  return {
    id: Number(p.id),
    owner: p.owner,
    location: p.location,
    ipfsHash: p.ipfsHash,
    status: Number(p.status),
    area: Number(p.area),
    propertyType: p.propertyType,
    timestamp: formatTimestamp(p.timestamp),

    // ✅ NEW FIELDS
    approvalRemark: p.approvalRemark,
    rejectionReason: p.rejectionReason,
    revokeRemark: p.revokeRemark,
  };
}