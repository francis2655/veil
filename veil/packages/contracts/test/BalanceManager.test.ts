import { expect } from "chai";
import { ethers } from "hardhat";

describe("BalanceManager", function () {
  let balanceManager: any;
  let owner: any;

  beforeEach(async function () {
    [owner] = await ethers.getSigners();

    const BalanceManager = await ethers.getContractFactory("BalanceManager");
    balanceManager = await BalanceManager.deploy();
    await balanceManager.deployed();
  });

  describe("Balance Operations", function () {
    it("Should initialize without error", async function () {
      expect(balanceManager.address).to.not.be.undefined;
    });
  });
});
