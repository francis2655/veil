import { expect } from "chai";
import { ethers } from "hardhat";

describe("SettlementEngine", function () {
  let settlementEngine: any;
  let owner: any;

  beforeEach(async function () {
    [owner] = await ethers.getSigners();

    const SettlementEngine = await ethers.getContractFactory("SettlementEngine");
    settlementEngine = await SettlementEngine.deploy();
    await settlementEngine.deployed();
  });

  describe("Settlement Creation", function () {
    it("Should initialize without error", async function () {
      expect(settlementEngine.address).to.not.be.undefined;
    });
  });
});
