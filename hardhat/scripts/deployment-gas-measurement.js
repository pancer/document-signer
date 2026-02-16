const { ethers } = require("hardhat");

async function main() {
  console.log("Measuring gas consumption for DocumentSigning contract deployment...");
  
  // Get the contract factory
  const DocumentSigning = await ethers.getContractFactory("DocumentSigning");
  
  // Estimate deployment gas
  const deploymentEstimate = await DocumentSigning.getDeployTransaction();
  const estimatedGas = await ethers.provider.estimateGas(deploymentEstimate);
  console.log(`Estimated deployment gas: ${estimatedGas.toString()}`);
  
  // Deploy the contract
  console.log("Deploying DocumentSigning contract...");
  const documentSigning = await DocumentSigning.deploy();
  await documentSigning.waitForDeployment();
  
  const contractAddress = await documentSigning.getAddress();
  console.log(`DocumentSigning deployed to: ${contractAddress}`);
  
  // Get the deployment transaction
  const deploymentTx = documentSigning.deploymentTransaction();
  const deploymentReceipt = await deploymentTx.wait();
  
  console.log(`Deployment transaction hash: ${deploymentTx.hash}`);
  console.log(`Actual deployment gas used: ${deploymentReceipt.gasUsed.toString()}`);
  
  // Calculate deployment cost
  const gasPrice = deploymentTx.gasPrice;
  const deploymentCostWei = deploymentReceipt.gasUsed * gasPrice;
  const deploymentCostEth = ethers.formatEther(deploymentCostWei);
  
  console.log(`Gas price: ${ethers.formatUnits(gasPrice, "gwei")} gwei`);
  console.log(`Deployment cost: ${deploymentCostEth} ETH`);
  
  // Calculate cost at different gas prices
  console.log("\n=== Deployment Cost at Different Gas Prices ===");
  const gasPrices = [0.1, 0.5, 1, 5, 10, 20, 50]; // in gwei
  const ethPriceUSD = 3000;
  
  gasPrices.forEach(price => {
    const priceWei = ethers.parseUnits(price.toString(), "gwei");
    const costWei = BigInt(deploymentReceipt.gasUsed.toString()) * priceWei;
    const costEth = ethers.formatEther(costWei);
    const costUSD = parseFloat(costEth) * ethPriceUSD;
    
    console.log(`${price} gwei: ${costEth} ETH ($${costUSD.toFixed(6)})`);
  });
  
  return {
    estimated: estimatedGas.toString(),
    actual: deploymentReceipt.gasUsed.toString(),
    transactionHash: deploymentTx.hash,
    contractAddress: contractAddress
  };
}

main()
  .then((results) => {
    console.log("\n=== DEPLOYMENT GAS MEASUREMENT RESULTS ===");
    console.log(`Estimated gas: ${results.estimated}`);
    console.log(`Actual gas used: ${results.actual}`);
    console.log(`Transaction hash: ${results.transactionHash}`);
    console.log(`Contract address: ${results.contractAddress}`);
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });