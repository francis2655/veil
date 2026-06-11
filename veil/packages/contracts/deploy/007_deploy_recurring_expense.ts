import { ethers } from "hardhat";

/**
 * Deployment Script 007: RecurringExpense
 * Deploy RecurringExpense contract
 */
async function main() {
  console.log("Deploying RecurringExpense...");

  const RecurringExpense = await ethers.getContractFactory("RecurringExpense");
  const recurringExpense = await RecurringExpense.deploy();

  await recurringExpense.deployed();

  console.log("RecurringExpense deployed to:", recurringExpense.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
