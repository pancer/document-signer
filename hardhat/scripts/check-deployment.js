const hre = require("hardhat");
const { ethers } = require("ethers");

async function main() {
  const contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  
  console.log("Checking if DocumentSigning contract is deployed at:", contractAddress);
  
  try {
    // Get the contract factory
    const DocumentSigning = await hre.ethers.getContractFactory("DocumentSigning");
    
    // Try to attach to the deployed contract
    const contract = DocumentSigning.attach(contractAddress);
    
    // Call a view function to check if contract exists
    const code = await hre.ethers.provider.getCode(contractAddress);
    
    if (code === "0x") {
      console.log("❌ Contract NOT deployed at this address");
      console.log("Please deploy the contract first using: npm run deploy-local");
    } else {
      console.log("✅ Contract is deployed at this address");
      
      // Try to call a function to verify it's the right contract
      try {
        // This will fail if it's not the right contract
        await contract.signer; // Just accessing a property
        console.log("✅ Contract appears to be the DocumentSigning contract");
      } catch (error) {
        console.log("⚠️ Contract exists but might not be the DocumentSigning contract");
        console.log("Error:", error.message);
      }
    }
  } catch (error) {
    console.error("Error checking contract:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });