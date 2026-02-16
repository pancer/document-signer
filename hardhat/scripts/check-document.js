const hre = require("hardhat");
const { ethers } = require("ethers");

async function main() {
  const contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  
  // The hash from the signed document
  const documentHash = "0xcaea4f94122f908bdbacdd2237f1cd992bb20e37eeb46758d3c84b5a134106d6";
  
  // The hash being verified
  const verificationHash = "0x779e5d358c00d245b5822a100adf753a0ed5a860c8ef8268982c0d1828ff25e7";
  
  // The new hash from the debug logs
  const newHash = "0x9071a3449804e94a939b685d9937c5a27d3ec1d65d5fbd227b9ee3726fb2d8ac";
  
  console.log("Checking if documents exist on blockchain...");
  console.log("Contract Address:", contractAddress);
  console.log("\n=== Original Signed Document ===");
  console.log("Document Hash:", documentHash);
  
  console.log("\n=== Document Being Verified ===");
  console.log("Verification Hash:", verificationHash);
  
  try {
    // Get the contract factory
    const DocumentSigning = await hre.ethers.getContractFactory("DocumentSigning");
    
    // Attach to the deployed contract
    const contract = DocumentSigning.attach(contractAddress);
    
    // Check if original signed document exists
    const exists = await contract.exists(documentHash);
    console.log("\nOriginal document exists:", exists);
    
    if (exists) {
      // Get document details
      const [signer, timestamp] = await contract.getDocument(documentHash);
      console.log("Signer Address:", signer);
      console.log("Timestamp:", timestamp);
      console.log("Signed Date:", new Date(Number(timestamp) * 1000).toLocaleString());
    }
    
    // Check if verification document exists
    const verificationExists = await contract.exists(verificationHash);
    console.log("\nVerification document exists:", verificationExists);
    
    if (verificationExists) {
      const [signer, timestamp] = await contract.getDocument(verificationHash);
      console.log("Verification Signer Address:", signer);
      console.log("Verification Timestamp:", timestamp);
      console.log("Verification Signed Date:", new Date(Number(timestamp) * 1000).toLocaleString());
    } else {
      console.log("❌ Verification document not found on blockchain");
    }
    
    // Check if new hash exists
    const newExists = await contract.exists(newHash);
    console.log("\nNew document exists:", newExists);
    
    if (newExists) {
      const [signer, timestamp] = await contract.getDocument(newHash);
      console.log("New Signer Address:", signer);
      console.log("New Timestamp:", timestamp);
      console.log("New Signed Date:", new Date(Number(timestamp) * 1000).toLocaleString());
    } else {
      console.log("❌ New document not found on blockchain");
    }
  } catch (error) {
    console.error("Error checking document:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });