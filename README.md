# Paper Document Signer

This repository contains a research paper and a reference implementation of a blockchain-based PDF notarization dApp. The system hashes original PDF bytes in the browser, registers the hash on-chain, and generates a signed PDF receipt with on-chain references.

## Root Folder Layout
- `paper/` - IEEE paper source (`paper.tex`)
- `hardhat/` - Solidity contract project (compile, test, local deploy)
- `frontend/` - React + Vite frontend dApp
- `README.md` - project overview and local test steps

## Local Test Steps

## Prerequisites
- Node.js `20.19+` (required by Vite 7 frontend)
- npm
- MetaMask (or another injected EVM wallet)

## 1. Start Local Blockchain
```bash
cd hardhat
npm install
npm run node
```

Keep this terminal running.

## 2. Deploy Contract
Open a second terminal:
```bash
cd hardhat
npm run deploy-local
```

Copy the deployed contract address from the output.

## 3. Configure Frontend
```bash
cd frontend
cp .env.example .env
```

Set these values in `frontend/.env`:
```env
VITE_REACT_APP_CONTRACT_ADDRESS=<DEPLOYED_CONTRACT_ADDRESS>
VITE_REACT_APP_RPC_URL=http://127.0.0.1:8545
VITE_REACT_APP_WALLETCONNECT_PROJECT_ID=default-project-id
```

## 4. Run Frontend
```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in terminal.

## 5. Configure MetaMask
Add network:
- Network Name: `Localhost 8545`
- RPC URL: `http://127.0.0.1:8545`
- Chain ID: `31337`
- Currency Symbol: `ETH`

Import one test account (from Hardhat defaults), e.g.:
- Private key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

## 6. Run Contract Tests (Optional)
```bash
cd hardhat
npm test
```

## 7. Manual End-to-End Check
1. In the app, connect wallet.
2. Go to **Sign Document** and upload a PDF.
3. Approve transaction in wallet.
4. Downloaded `*-signed.pdf` should contain watermark text with:
   - File hash
   - Transaction hash
   - Block number
   - Chain ID
   - Contract address
   - Signer
5. Verify by:
   - Uploading the original PDF in **Verify Document**, or
   - Using **Search Document** with the hash.
