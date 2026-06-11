import { expect } from "chai";
import { ethers } from "hardhat";

describe("DisputeResolver", function () {
  let disputeResolver: any;
  let owner: any;

  beforeEach(async function () {
    [owner] = await ethers.getSigners();

    const DisputeResolver = await ethers.getContractFactory("DisputeResolver");
    disputeResolver = await DisputeResolver.deploy();
    await disputeResolver.deployed();
  });

  describe("Dispute Creation", function () {
    it("Should initialize without error", async function () {
      expect(disputeResolver.address).to.not.be.undefined;
    });
  });
});
