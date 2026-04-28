# ⬡ LandChain — Blockchain Land Registry System

A full-stack decentralized application for registering, approving, and transferring land property ownership using **Ethereum**, **IPFS**, and **React**.

---

## 📁 Project Structure

```
land-registry/
├── contracts/
│   └── LandRegistry.sol          # Solidity smart contract
├── scripts/
│   └── deploy.js                 # Hardhat deployment script
├── test/
│   └── LandRegistry.test.js      # Contract unit tests
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── Navbar.js
│       │   ├── Dashboard.js
│       │   ├── RegisterProperty.js
│       │   ├── AllProperties.js
│       │   ├── MyProperties.js
│       │   ├── AdminPanel.js
│       │   └── TransferHistory.js
│       ├── utils/
│       │   ├── blockchain.js     # Ethers.js helpers
│       │   ├── ipfs.js           # Pinata IPFS helpers
│       │   └── contract.json     # Auto-generated after deploy
│       ├── App.js
│       ├── App.css
│       └── index.js
├── hardhat.config.js
├── package.json
├── .env.example
└── README.md
```

---

## 🔧 Prerequisites

Install these before anything else:

| Tool | Link | Check |
|------|------|-------|
| Node.js v18+ (LTS) | https://nodejs.org | `node -v` |
| MetaMask (Chrome) | https://metamask.io | Browser extension |
| Git | https://git-scm.com | `git --version` |

---

## 🚀 Quick Start (Local Development)

### Step 1 — Install Dependencies

```bash
# In root folder (land-registry/)
npm install

# In frontend folder
cd frontend
npm install
cd ..
```

### Step 2 — Start Local Blockchain

Open a **new terminal** and run:

```bash
npx hardhat node
```

This starts a local Ethereum node at `http://127.0.0.1:8545`  
It will print **20 test accounts** with private keys — **copy Account #0's private key**.

### Step 3 — Connect MetaMask to Local Network

1. Open MetaMask → Click network dropdown → **Add a network manually**
2. Fill in:
   - **Network Name:** Hardhat Local
   - **RPC URL:** `http://127.0.0.1:8545`
   - **Chain ID:** `1337`
   - **Currency Symbol:** `ETH`
3. Click Save
4. Click **Import Account** → paste the **Account #0 private key** from Step 2
   - This account becomes the **Admin** (the one that deployed the contract)

### Step 4 — Deploy Smart Contract (Local)

In the original terminal:

```bash
npm run deploy:local
```

You'll see:
```
✅ LandRegistry deployed to: 0xYourContractAddress
📄 Contract data saved to frontend/src/utils/contract.json
```

> The deploy script automatically writes the contract address + ABI to `frontend/src/utils/contract.json` — no manual copy-paste needed!

### Step 5 — Start the Frontend

```bash
npm run frontend
# or: cd frontend && npm start
```

Open http://localhost:3000 — your app is live! 🎉

---

## 🌐 Deploy to Sepolia Testnet (Real Blockchain)

### Step 1 — Get a Free RPC URL

Go to **Alchemy**: https://alchemy.com
1. Sign up → Create App → Select **Ethereum** + **Sepolia**
2. Copy your **HTTPS URL** — looks like:
   `https://eth-sepolia.g.alchemy.com/v2/abc123...`

### Step 2 — Get Test ETH

Go to https://sepoliafaucet.com  
Paste your MetaMask wallet address → receive free Sepolia ETH

### Step 3 — Configure Environment

```bash
# In land-registry/ root
cp .env.example .env
```

Edit `.env`:
```
SEPOLIA_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
PRIVATE_KEY=your_metamask_private_key_without_0x
```

> ⚠️ **How to export MetaMask Private Key:**  
> MetaMask → Click account name → Account Details → Export Private Key  
> Remove the `0x` prefix when pasting into `.env`

### Step 4 — Deploy to Sepolia

```bash
npm run deploy:sepolia
```

### Step 5 — Set MetaMask to Sepolia

In MetaMask → Switch to **Sepolia Test Network**

---

## 📦 IPFS Setup (Pinata)

Pinata stores your land documents on IPFS for free.

1. Sign up at https://pinata.cloud
2. Go to **API Keys** → Generate New Key → Enable `pinFileToIPFS`
3. Copy your **JWT token** (recommended) or API Key + Secret

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:
```
REACT_APP_PINATA_JWT=your_jwt_token_here
```

> 💡 Without Pinata credentials, the app still works in local dev — it uses a mock IPFS hash so you can test the full flow.

---

## 🧪 Run Tests

```bash
npm test
```

Tests cover:
- Admin is set on deployment
- Property registration
- Admin-only approval
- Ownership transfer
- Transfer history recording
- Rejecting unapproved transfers

---

## 🎮 How to Use the App

### As a Regular User:
1. **Connect MetaMask** → click "Connect Wallet" in the navbar
2. **Register Property** → fill location, area, type → upload document → click "Upload to IPFS" → click "Register on Blockchain"
3. **Wait for Admin approval** (see status badge on property card)
4. **Transfer Ownership** → once approved, enter recipient's address and click Transfer

### As Admin (Account #0 / deployer):
1. Connect with the **deployer wallet** — you'll see an "ADMIN" badge
2. Go to **Admin Panel** → see all pending properties
3. Click **✓ Approve** on any pending property
4. All approved properties can now be transferred by their owners

### View Transfer History:
- Click **📜 History** on any property card to see the full on-chain ownership trail

---

## 🔐 Security Concepts (For Viva)

| Concept | Where Used |
|---------|-----------|
| Public-Key Cryptography | MetaMask wallet authentication |
| ECDSA Signatures | Every blockchain transaction |
| Immutable Ledger | Property records can't be deleted |
| Content Addressing (SHA-256) | IPFS document hashing |
| Smart Contract Access Control | `onlyAdmin`, `onlyOwner` modifiers |
| Decentralization | No central server; Ethereum + IPFS |
| Gas Fees | Transaction costs on Ethereum |

---

## 🧩 Architecture

```
User Browser
    │
    ├── React Frontend (localhost:3000)
    │       ├── ethers.js  ──────────────►  Ethereum Node (Local/Sepolia)
    │       │                                     │
    │       │                               LandRegistry.sol
    │       │                               (Smart Contract)
    │       │
    │       └── axios  ──────────────────►  Pinata API
    │                                             │
    │                                        IPFS Network
    │                                    (Document Storage)
    │
    └── MetaMask (Wallet / Signer)
```

---

## ⚡ Common Issues & Fixes

| Problem | Fix |
|---------|-----|
| "MetaMask not found" | Install the MetaMask Chrome extension |
| "Wrong network" | Switch MetaMask to Hardhat Local (1337) or Sepolia |
| Transaction fails | Make sure you have ETH balance (test ETH for local/Sepolia) |
| Contract not found | Re-run `npm run deploy:local` — check contract.json was updated |
| IPFS upload fails | Check Pinata credentials in `frontend/.env`; app uses mock hash without them |
| Nonce error | MetaMask → Settings → Advanced → Reset Account |
| Port 8545 busy | Kill existing hardhat node: `pkill -f hardhat` |

---

## 📜 Smart Contract Functions

| Function | Who Can Call | Description |
|----------|-------------|-------------|
| `registerProperty(location, ipfsHash, area, type)` | Anyone | Register a new property |
| `approveProperty(id)` | Admin only | Approve a pending property |
| `transferOwnership(id, newOwner)` | Property owner | Transfer to new wallet |
| `getAllProperties()` | Anyone | Read all properties |
| `getMyProperties()` | Anyone | Read caller's properties |
| `getProperty(id)` | Anyone | Read one property |
| `getTransferHistory(id)` | Anyone | Read ownership trail |

---

## 🛠️ NPM Scripts Reference

| Command | What it does |
|---------|-------------|
| `npm install` | Install root (hardhat) dependencies |
| `npm run compile` | Compile Solidity contracts |
| `npm test` | Run contract unit tests |
| `npm run node` | Start local Hardhat blockchain |
| `npm run deploy:local` | Deploy to local node |
| `npm run deploy:sepolia` | Deploy to Sepolia testnet |
| `npm run frontend` | Start React dev server |
| `npm run install:all` | Install both root + frontend deps |
