# Document Signing DApp

A React application for signing PDF documents on the blockchain using Ethereum and EVM-compatible chains.

## Tech Stack

- **React 19** - UI framework
- **Vite** - Build tool and dev server
- **Wagmi** - React Hooks for Ethereum
- **Viem** - TypeScript interface for Ethereum (faster than ethers.js)
- **RainbowKit** - Beautiful wallet connection UI
- **Material-UI (MUI)** - React component library
- **pdf-lib** - PDF manipulation library

## Supported Chains

- Ethereum Mainnet
- Polygon
- Arbitrum
- Optimism

## Prerequisites

- Node.js 18+ installed
- A wallet (MetaMask, Coinbase Wallet, WalletConnect, etc.)
- WalletConnect Project ID (get from [cloud.walletconnect.com](https://cloud.walletconnect.com))

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory based on `.env.example`:
```bash
cp .env.example .env
```

3. Add your environment variables to `.env`:
```env
REACT_APP_CONTRACT_ADDRESS=your_contract_address_here
REACT_APP_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id_here
```

### Getting WalletConnect Project ID

1. Go to [cloud.walletconnect.com](https://cloud.walletconnect.com)
2. Sign in or create an account
3. Create a new project
4. Copy the Project ID to your `.env` file

## Running the Application

Start the development server:
```bash
npm run dev
```

The app will open at [http://localhost:3000](http://localhost:3000)

## Building for Production

```bash
npm run build
```

The build files will be in the `dist/` directory.

## Features

### Wallet Connection
- Connect with MetaMask, Coinbase Wallet, WalletConnect, and 400+ other wallets
- Automatic chain detection and switching
- Beautiful wallet selection modal by RainbowKit

### Document Signing
- Upload PDF documents
- Calculate SHA-256 hash
- Sign documents on the blockchain
- Download signed documents with watermark

### Document Verification
- Search for documents by hash
- View signer address and timestamp
- Verify document authenticity

## Project Structure

```
frontend/
├── public/              # Static assets
├── src/
│   ├── config/
│   │   └── wagmiConfig.js     # Wagmi configuration
│   ├── hooks/
│   │   └── useContract.js     # Custom contract hooks
│   ├── components/            # React components
│   ├── App.jsx                # Main application component
│   ├── main.jsx               # Entry point
│   ├── contractABI.js         # Smart contract ABI
│   └── watermark.js           # PDF watermark utility
├── index.html             # HTML entry point
├── vite.config.js         # Vite configuration
├── .env.example           # Environment variables template
└── package.json
```

## Wagmi Hooks Used

| Hook | Purpose |
|------|---------|
| `useAccount` | Get connected account, chain, status |
| `useReadContract` | Read from smart contract |
| `useWriteContract` | Write to smart contract |
| `useWaitForTransactionReceipt` | Wait for transaction confirmation |

## Development

### Adding New Chains

Edit `src/config/wagmiConfig.js`:

```javascript
import { polygon, arbitrum, optimism, mainnet, base } from 'wagmi/chains';

export const config = createConfig({
  // ...
  chains: [mainnet, polygon, arbitrum, optimism, base],
});
```

### Adding New Contract Functions

Edit `src/hooks/useContract.js`:

```javascript
const { data } = useReadContract({
  address: contractAddress,
  abi: contractABI,
  functionName: 'yourFunctionName',
  args: [arg1, arg2],
});
```

## Troubleshooting

### Wallet Connection Issues

- Ensure your wallet is unlocked
- Make sure you're on a supported chain
- Check that your WalletConnect Project ID is correct

### Transaction Failures

- Ensure you have enough ETH/gas for the transaction
- Check that the contract is deployed on the current chain
- Verify your account has permission to call the contract function

### Build Errors

- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Clear cache: `npm cache clean --force`

## Migration from Create React App

This project was migrated from Create React App to Vite to enable RainbowKit support. Key changes:

1. Replaced `react-scripts` with `vite`
2. Renamed `index.js` to `main.jsx` for Vite
3. Renamed `App.js` to `App.jsx` for JSX support
4. Created `vite.config.js` for Vite configuration
5. Updated `index.html` for Vite's module system
6. Updated scripts in `package.json`:
   - `npm start` → `npm run dev`
   - `npm run build` → `vite build`
   - Added `npm run preview` for production preview

## Resources

- [Wagmi Documentation](https://wagmi.sh/)
- [RainbowKit Documentation](https://www.rainbowkit.com/)
- [Viem Documentation](https://viem.sh/)
- [React Query Documentation](https://tanstack.com/query/latest)
- [Vite Documentation](https://vitejs.dev/)
- [WalletConnect Cloud](https://cloud.walletconnect.com/)

## License

MIT
