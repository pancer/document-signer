# 🚀 Usage Guide - Document Signing DApp

This guide shows you how to use the complete Hardhat setup with your document signer frontend.

## ✅ What's Working

- **All tests passing**: 9/9 tests ✅
- **Contract deployment**: Working ✅
- **Frontend config generation**: Working ✅
- **Predefined accounts**: 5 accounts with 10,000 ETH each ✅

## 🎯 Quick Start

### 1. Start the Local Node

```bash
cd hardhat
npm run node
```

Keep this terminal open - this is your local blockchain.

### 2. Deploy the Contract

In a NEW terminal:

```bash
cd hardhat
npm run deploy-local
```

You'll see output like:
```
DocumentSigning deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### 3. Update Your Frontend

Copy the contract address from the deployment output and update your frontend:

**In `frontend/.env`:**
```bash
REACT_APP_CONTRACT_ADDRESS_LOCAL=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### 4. Configure MetaMask

**Add Localhost Network:**
- Network Name: `Localhost 8545`
- RPC URL: `http://127.0.0.1:8545`
- Chain ID: `31337`
- Currency Symbol: `ETH`

**Import Test Accounts:**
1. Click MetaMask → Import Account
2. Use these private keys:

```
Account 0: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
Account 1: 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d
Account 2: 0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a
Account 3: 0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6
Account 4: 0x47e179ec197488593b187f80a00eb0da91f1b9d0b13f8733639f19c30a34926a
```

### 5. Start Your Frontend

```bash
cd frontend
npm run dev
```

### 6. Test Your DApp

1. Open your frontend in the browser
2. Connect MetaMask (make sure you're on Localhost 8545 network)
3. Test document signing with different accounts

## 🔧 Frontend Integration

### Update Wagmi Config

Make sure your `frontend/src/config/wagmiConfig.js` includes localhost:

```javascript
import { createConfig, http } from 'wagmi';
import { mainnet, polygon, arbitrum, optimism } from 'wagmi/chains';

// Add localhost chain
const localhostChain = {
  id: 31337,
  name: 'Localhost',
  nativeCurrency: { decimals: 18, name: 'Ether', symbol: 'ETH' },
  rpcUrls: { 
    default: { http: ['http://127.0.0.1:8545'] },
    public: { http: ['http://127.0.0.1:8545'] }
  },
  testnet: true,
};

export const config = createConfig({
  chains: [mainnet, polygon, arbitrum, optimism, localhostChain],
  // ... rest of your config
  transports: {
    [mainnet.id]: http(),
    [polygon.id]: http(),
    [arbitrum.id]: http(),
    [optimism.id]: http(),
    [31337]: http(), // localhost
  },
});
```

### Contract ABI

The contract ABI is generated at: `hardhat/artifacts/contracts/DocumentSigning.sol/DocumentSigning.json`

Copy the `abi` array to your frontend `src/contractABI.js`.

## 🧪 Testing Scenarios

### Single User Testing
- Use Account 0 for basic functionality
- Test document signing, verification, and retrieval

### Multi-User Testing
- Switch between Accounts 0-4
- Test different users signing different documents
- Verify each user can only see their own signed documents

### Edge Cases
- Test duplicate signing prevention
- Test empty hash rejection
- Test non-existent document queries

## 🔄 Resetting the State

To reset everything:
1. Stop the Hardhat node (Ctrl+C)
2. Restart: `npm run node`
3. Redeploy: `npm run deploy-local`
4. Update frontend with new contract address

## 📋 Available Commands

```bash
cd hardhat

# Compile contracts
npm run compile

# Run tests
npm run test

# Start local node
npm run node

# Deploy to local node
npm run deploy-local

# Clean build artifacts
npm run clean

# Check contract sizes
npm run size

# Generate coverage report
npm run coverage
```

## 🎉 Success Criteria

Your setup is working when:
- ✅ All 9 tests pass
- ✅ Contract deploys successfully
- ✅ Frontend connects to localhost network
- ✅ MetaMask shows test accounts with 10,000 ETH
- ✅ Document signing works in the UI
- ✅ Multiple accounts can sign different documents

## 🆘 Troubleshooting

### MetaMask Connection Issues
- Ensure Hardhat node is running (`npm run node`)
- Check MetaMask is on Localhost 8545 network (Chain ID: 31337)
- Verify RPC URL: http://127.0.0.1:8545

### Transaction Failures
- Check account has ETH balance (should be 10,000 ETH)
- Verify contract address is correct in frontend
- Check browser console for specific errors

### Frontend Not Connecting
- Ensure environment variables are loaded
- Check wagmi configuration includes localhost
- Verify contract ABI is correctly imported

## 📚 Additional Resources

- **Full Documentation**: `README.md`
- **Frontend Integration**: `frontend-integration.md`
- **Contract Details**: `contracts/DocumentSigning.sol`
- **Test Examples**: `test/DocumentSigning.test.js`

You now have a complete, working Hardhat setup that replaces Ganache with a modern, fast, and automated solution! 🚀