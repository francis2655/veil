import { ethers } from "hardhat";

/**
 * Deployment Script 005: DisputeResolver
 * Deploy DisputeResolver contract
 */
async function main() {
  console.log("Deploying DisputeResolver...");

  const DisputeResolver = await ethers.getContractFactory("DisputeResolver");
  const disputeResolver = await DisputeResolver.deploy();

  await disputeResolver.deployed();

  console.log("DisputeResolver deployed to:", disputeResolver.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
