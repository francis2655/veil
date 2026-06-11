import { ethers } from "hardhat";

/**
 * Deployment Script 002: TrustScore
 * Deploy TrustScore contract
 */
async function main() {
  console.log("Deploying TrustScore...");

  const TrustScore = await ethers.getContractFactory("TrustScore");
  const trustScore = await TrustScore.deploy();

  await trustScore.deployed();

  console.log("TrustScore deployed to:", trustScore.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
