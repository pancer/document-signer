const { ethers } = require("hardhat");
const crypto = require('crypto');

async function main() {
  console.log("Starting gas measurement for signDocument function...");
  
  // Get the contract factory
  const DocumentSigning = await ethers.getContractFactory("DocumentSigning");
  
  // Deploy the contract
  console.log("Deploying DocumentSigning contract...");
  const documentSigning = await DocumentSigning.deploy();
  await documentSigning.waitForDeployment();
  
  const contractAddress = await documentSigning.getAddress();
  console.log(`DocumentSigning deployed to: ${contractAddress}`);
  
  // Generate a random document hash
  const randomBytes = crypto.randomBytes(32);
  const docHash = ethers.keccak256(randomBytes);
  console.log(`Generated document hash: ${docHash}`);
  
  // Measure gas for signDocument function
  console.log("\nMeasuring gas consumption for signDocument function...");
  
  // Get the signer
  const [signer] = await ethers.getSigners();
  console.log(`Using account: ${signer.address}`);
  
  // Estimate gas first
  const gasEstimate = await documentSigning.signDocument.estimateGas(docHash);
  console.log(`Estimated gas: ${gasEstimate.toString()}`);
  
  // Execute the transaction and get actual gas used
  const tx = await documentSigning.signDocument(docHash);
  const receipt = await tx.wait();
  
  console.log(`Transaction hash: ${tx.hash}`);
  console.log(`Actual gas used: ${receipt.gasUsed.toString()}`);
  
  // Calculate gas cost in ETH (assuming gas price from the network)
  const gasPrice = tx.gasPrice;
  const gasCostInWei = receipt.gasUsed * gasPrice;
  const gasCostInEth = ethers.formatEther(gasCostInWei);
  
  console.log(`Gas price: ${ethers.formatUnits(gasPrice, "gwei")} gwei`);
  console.log(`Total gas cost: ${gasCostInEth} ETH`);
  
  // Test with a few more document hashes to get average
  console.log("\nRunning additional tests for average gas consumption...");
  let totalGas = BigInt(receipt.gasUsed.toString());
  const testCount = 5;
  
  for (let i = 0; i < testCount - 1; i++) {
    const newRandomBytes = crypto.randomBytes(32);
    const newDocHash = ethers.keccak256(newRandomBytes);
    
    const newTx = await documentSigning.signDocument(newDocHash);
    const newReceipt = await newTx.wait();
    
    totalGas += BigInt(newReceipt.gasUsed.toString());
    console.log(`Test ${i + 2}: ${newReceipt.gasUsed.toString()} gas`);
  }
  
  const averageGas = totalGas / BigInt(testCount);
  console.log(`\nAverage gas consumption across ${testCount} transactions: ${averageGas.toString()}`);
  
  return {
    estimated: gasEstimate.toString(),
    actual: receipt.gasUsed.toString(),
    average: averageGas.toString(),
    transactionHash: tx.hash
  };
}

main()
  .then((results) => {
    console.log("\n=== GAS MEASUREMENT RESULTS ===");
    console.log(`Estimated gas: ${results.estimated}`);
    console.log(`Actual gas used: ${results.actual}`);
    console.log(`Average gas (5 tests): ${results.average}`);
    console.log(`Transaction hash: ${results.transactionHash}`);
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });