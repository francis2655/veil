import { ethers } from "hardhat";

/**
 * Deployment Script 001: GroupRegistry
 * Deploy GroupRegistry contract
 * Must be deployed first (other contracts depend on it)
 */
async function main() {
  console.log("Deploying GroupRegistry...");

  const GroupRegistry = await ethers.getContractFactory("GroupRegistry");
  const groupRegistry = await GroupRegistry.deploy();

  await groupRegistry.deployed();

  console.log("GroupRegistry deployed to:", groupRegistry.address);

  // Save address
  const addresses = {
    GroupRegistry: groupRegistry.address,
  };

  console.log("Addresses:", addresses);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
