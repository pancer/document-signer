const { ethers } = require("ethers");

// Gas consumption from our measurement
const gasUsed = 68119;
const gasPriceGwei = 0.136; // Average gas price in gwei

// Convert gas price from gwei to wei
const gasPriceWei = ethers.parseUnits(gasPriceGwei.toString(), "gwei");

// Calculate total cost in wei
const totalCostWei = BigInt(gasUsed) * gasPriceWei;

// Convert to ETH
const totalCostEth = ethers.formatEther(totalCostWei);

// Convert to USD (assuming ETH price of $3,000)
const ethPriceUSD = 3000;
const totalCostUSD = parseFloat(totalCostEth) * ethPriceUSD;

console.log("=== ETH Cost Calculation ===");
console.log(`Gas used: ${gasUsed.toLocaleString()}`);
console.log(`Gas price: ${gasPriceGwei} gwei`);
console.log(`Gas price in wei: ${gasPriceWei.toString()}`);
console.log(`Total cost in wei: ${totalCostWei.toString()}`);
console.log(`Total cost in ETH: ${totalCostEth}`);
console.log(`Total cost in USD (at $${ethPriceUSD}/ETH): $${totalCostUSD.toFixed(6)}`);

// Also calculate for different gas prices to show the range
console.log("\n=== Cost at Different Gas Prices ===");
const gasPrices = [0.1, 0.5, 1, 5, 10, 20, 50]; // in gwei

gasPrices.forEach(price => {
  const priceWei = ethers.parseUnits(price.toString(), "gwei");
  const costWei = BigInt(gasUsed) * priceWei;
  const costEth = ethers.formatEther(costWei);
  const costUSD = parseFloat(costEth) * ethPriceUSD;
  
  console.log(`${price} gwei: ${costEth} ETH ($${costUSD.toFixed(6)})`);
});