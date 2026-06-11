import { ethers } from "hardhat";

/**
 * Deployment Script 003: BalanceManager
 * Deploy BalanceManager contract
 */
async function main() {
  console.log("Deploying BalanceManager...");

  const BalanceManager = await ethers.getContractFactory("BalanceManager");
  const balanceManager = await BalanceManager.deploy();

  await balanceManager.deployed();

  console.log("BalanceManager deployed to:", balanceManager.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
