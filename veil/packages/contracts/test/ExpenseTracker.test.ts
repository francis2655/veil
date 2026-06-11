import { expect } from "chai";
import { ethers } from "hardhat";

describe("ExpenseTracker", function () {
  let expenseTracker: any;
  let groupRegistry: any;
  let owner: any;
  let addr1: any;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();

    const GroupRegistry = await ethers.getContractFactory("GroupRegistry");
    groupRegistry = await GroupRegistry.deploy();
    await groupRegistry.deployed();

    const ExpenseTracker = await ethers.getContractFactory("ExpenseTracker");
    expenseTracker = await ExpenseTracker.deploy();
    await expenseTracker.deployed();

    // Initialize with addresses
    await expenseTracker.initialize(ethers.constants.AddressZero, groupRegistry.address);
  });

  describe("Expense Creation", function () {
    beforeEach(async function () {
      await groupRegistry.createGroup("Roommates", "Shared expenses");
      await groupRegistry.addMember(0, addr1.address);
    });

    it("Should track expense count", async function () {
      const countBefore = await expenseTracker.getExpenseCount(0);
      expect(countBefore).to.equal(0);
    });
  });
});
