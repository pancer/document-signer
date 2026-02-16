const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying DocumentSigning contract...");
  
  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  
  const balance = await deployer.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance));
  
  // Deploy the contract
  const DocumentSigning = await hre.ethers.getContractFactory("DocumentSigning");
  const documentSigning = await DocumentSigning.deploy();
  
  await documentSigning.waitForDeployment();
  const contractAddress = await documentSigning.getAddress();
  
  console.log("DocumentSigning deployed to:", contractAddress);
  
  // Get all available accounts for UI testing
  const accounts = await hre.ethers.getSigners();
  const accountInfo = accounts.map((account, index) => ({
    index,
    address: account.address,
    privateKey: account.privateKey || `Account ${index} (private key not available in this context)`
  }));
  
  // Save contract and account info for frontend
  const frontendInfo = {
    contractAddress,
    network: {
      name: hre.network.name,
      chainId: hre.network.config.chainId
    },
    accounts: accountInfo,
    deploymentInfo: {
      deployer: deployer.address,
      balance: hre.ethers.formatEther(balance),
      timestamp: new Date().toISOString()
    }
  };
  
  // Write to frontend-contract-info.json
  const infoPath = path.join(__dirname, "../frontend-contract-info.json");
  fs.writeFileSync(infoPath, JSON.stringify(frontendInfo, null, 2));
  console.log("Contract and account info saved to frontend-contract-info.json");
  
  // Display test accounts info
  console.log("\n=== TEST ACCOUNTS FOR UI TESTING ===");
  accountInfo.forEach((account) => {
    console.log(`Account ${account.index}: ${account.address}`);
  });
  console.log("\nAdd these accounts to MetaMask for testing:");
  console.log("Network: Localhost 8545");
  console.log("Chain ID: 31337");
  console.log("RPC URL: http://127.0.0.1:8545");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
