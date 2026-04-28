import axios from "axios";

// ---- PINATA CONFIG ----
// Set these in frontend/.env
const PINATA_JWT = process.env.REACT_APP_PINATA_JWT || "";
console.log("JWT:", PINATA_JWT);
const PINATA_API_KEY = process.env.REACT_APP_PINATA_API_KEY || "";
const PINATA_SECRET = process.env.REACT_APP_PINATA_SECRET || "";

export const IPFS_GATEWAY = "https://gateway.pinata.cloud/ipfs/";

// Upload file to IPFS via Pinata
export async function uploadToIPFS(file, metadata = {}) {
  if (!PINATA_JWT && !PINATA_API_KEY) {
    // Fallback: return mock hash for local dev without Pinata
    console.warn("No Pinata credentials found. Using mock IPFS hash for development.");
    return `QmMock${Date.now()}LocalDev`;
  }

  const formData = new FormData();
  formData.append("file", file);

  const pinataMetadata = JSON.stringify({
    name: metadata.name || file.name,
    keyvalues: {
      location: metadata.location || "",
      propertyType: metadata.propertyType || "",
    },
  });
  formData.append("pinataMetadata", pinataMetadata);

  const pinataOptions = JSON.stringify({ cidVersion: 0 });
  formData.append("pinataOptions", pinataOptions);

  const headers = PINATA_JWT
    ? { Authorization: `Bearer ${PINATA_JWT}` }
    : {
        pinata_api_key: PINATA_API_KEY,
        pinata_secret_api_key: PINATA_SECRET,
      };

  const response = await axios.post(
    "https://api.pinata.cloud/pinning/pinFileToIPFS",
    formData,
    { headers, maxBodyLength: Infinity }
  );

  return response.data.IpfsHash;
}

// Get IPFS gateway URL from hash
export function getIPFSUrl(hash) {
  if (!hash) return null;
  if (hash.startsWith("QmMock")) return null; // mock hash
  return `${IPFS_GATEWAY}${hash}`;
}
