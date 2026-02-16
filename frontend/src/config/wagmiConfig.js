import { createConfig, http } from 'wagmi';
import { mainnet, polygon, arbitrum, optimism } from 'wagmi/chains';
import { injected, walletConnect } from 'wagmi/connectors';

// Localhost chain configuration
const localhostChain = {
  id: 31337,
  name: 'Localhost',
  nativeCurrency: {
    decimals: 18,
    name: 'Ether',
    symbol: 'ETH',
  },
  rpcUrls: {
    default: { http: [import.meta.env.VITE_REACT_APP_RPC_URL || 'http://127.0.0.1:8545'] },
    public: { http: [import.meta.env.VITE_REACT_APP_RPC_URL || 'http://127.0.0.1:8545'] },
  },
  testnet: true,
};

export const config = createConfig({
  chains: [mainnet, polygon, arbitrum, optimism, localhostChain],
  connectors: [
    injected(),
    walletConnect({
      projectId: import.meta.env.VITE_REACT_APP_WALLETCONNECT_PROJECT_ID || 'default-project-id',
      showQrModal: true,
    }),
  ],
  transports: {
    [mainnet.id]: http(import.meta.env.VITE_REACT_APP_RPC_URL),
    [polygon.id]: http(import.meta.env.VITE_REACT_APP_RPC_URL),
    [arbitrum.id]: http(import.meta.env.VITE_REACT_APP_RPC_URL),
    [optimism.id]: http(import.meta.env.VITE_REACT_APP_RPC_URL),
    [31337]: http(import.meta.env.VITE_REACT_APP_RPC_URL), // localhost RPC URL
  },
});
