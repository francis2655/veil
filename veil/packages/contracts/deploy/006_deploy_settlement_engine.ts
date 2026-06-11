import { ethers } from "hardhat";

/**
 * Deployment Script 006: SettlementEngine
 * Deploy SettlementEngine contract
 */
async function main() {
  console.log("Deploying SettlementEngine...");

  const SettlementEngine = await ethers.getContractFactory("SettlementEngine");
  const settlementEngine = await SettlementEngine.deploy();

  await settlementEngine.deployed();

  console.log("SettlementEngine deployed to:", settlementEngine.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
