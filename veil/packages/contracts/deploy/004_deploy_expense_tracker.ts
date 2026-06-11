import { ethers } from "hardhat";

/**
 * Deployment Script 004: ExpenseTracker
 * Deploy ExpenseTracker contract
 */
async function main() {
  console.log("Deploying ExpenseTracker...");

  const ExpenseTracker = await ethers.getContractFactory("ExpenseTracker");
  const expenseTracker = await ExpenseTracker.deploy();

  await expenseTracker.deployed();

  console.log("ExpenseTracker deployed to:", expenseTracker.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
