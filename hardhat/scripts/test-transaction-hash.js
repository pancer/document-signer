const hre = require("hardhat");
const { ethers } = require("ethers");

async function main() {
  const contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  
  // The hash from the signed document (from check-document.js)
  const documentHash = "0x9071a3449804e94a939b685d9937c5a27d3ec1d65d5fbd227b9ee3726fb2d8ac";
  
  console.log("Testing transaction hash retrieval...");
  console.log("Contract Address:", contractAddress);
  console.log("Document Hash:", documentHash);
  
  try {
    // Get the contract factory
    const DocumentSigning = await hre.ethers.getContractFactory("DocumentSigning");
    
    // Attach to the deployed contract
    const contract = DocumentSigning.attach(contractAddress);
    
    // Check if document exists
    const exists = await contract.exists(documentHash);
    console.log("\nDocument exists:", exists);
    
    if (exists) {
      // Get document details
      const [signer, timestamp] = await contract.getDocument(documentHash);
      console.log("Signer Address:", signer);
      console.log("Timestamp:", timestamp);
      console.log("Signed Date:", new Date(Number(timestamp) * 1000).toLocaleString());
      
      // Query the DocumentSigned events to get the transaction hash
      console.log("\n=== QUERYING EVENTS FOR TRANSACTION HASH ===");
      
      // Get the filter for DocumentSigned events with our specific hash
      const filter = contract.filters.DocumentSigned(documentHash);
      
      // Query the events
      const events = await contract.queryFilter(filter, 0, "latest");
      
      console.log(`Found ${events.length} DocumentSigned events for this hash`);
      
      if (events.length > 0) {
        const event = events[0];
        console.log("\n=== EVENT DETAILS ===");
        console.log("Transaction Hash:", event.transactionHash);
        console.log("Block Number:", event.blockNumber);
        console.log("Block Hash:", event.blockHash);
        console.log("Event Args:");
        console.log("  - Document Hash:", event.args.docHash);
        console.log("  - Signer:", event.args.signer);
        console.log("  - Timestamp:", event.args.timestamp);
        
        // Get the full transaction details
        const tx = await hre.ethers.provider.getTransaction(event.transactionHash);
        console.log("\n=== TRANSACTION DETAILS ===");
        console.log("From:", tx.from);
        console.log("To:", tx.to);
        console.log("Gas Limit:", tx.gasLimit.toString());
        console.log("Gas Price:", tx.gasPrice ? tx.gasPrice.toString() : "N/A");
        
        // Get the transaction receipt
        const receipt = await hre.ethers.provider.getTransactionReceipt(event.transactionHash);
        console.log("\n=== TRANSACTION RECEIPT ===");
        console.log("Status:", receipt.status === 1 ? "Success" : "Failed");
        console.log("Gas Used:", receipt.gasUsed.toString());
        console.log("Cumulative Gas Used:", receipt.cumulativeGasUsed.toString());
        console.log("Logs:", receipt.logs.length);
      } else {
        console.log("❌ No DocumentSigned events found for this hash");
      }
    } else {
      console.log("❌ Document not found on blockchain");
      
      // Let's try to sign this document to test
      console.log("\n=== SIGNING DOCUMENT FOR TESTING ===");
      const [signer] = await hre.ethers.getSigners();
      console.log("Signing with account:", signer.address);
      
      const tx = await contract.connect(signer).signDocument(documentHash);
      console.log("Transaction hash:", tx.hash);
      console.log("Waiting for confirmation...");
      
      const receipt = await tx.wait();
      console.log("Transaction confirmed!");
      console.log("Block number:", receipt.blockNumber);
      console.log("Gas used:", receipt.gasUsed.toString());
      
      // Now query the events again
      console.log("\n=== QUERYING EVENTS AFTER SIGNING ===");
      const filter = contract.filters.DocumentSigned(documentHash);
      const events = await contract.queryFilter(filter, 0, "latest");
      
      if (events.length > 0) {
        console.log("✅ Found DocumentSigned event!");
        console.log("Transaction Hash:", events[0].transactionHash);
      }
    }
  } catch (error) {
    console.error("Error:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });