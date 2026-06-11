import { expect } from "chai";
import { ethers } from "hardhat";

describe("TrustScore", function () {
  let trustScore: any;
  let owner: any;
  let addr1: any;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();

    const TrustScore = await ethers.getContractFactory("TrustScore");
    trustScore = await TrustScore.deploy();
    await trustScore.deployed();
  });

  describe("Score Management", function () {
    it("Should initialize score for new user", async function () {
      await trustScore.initializeScore(owner.address);
      const score = await trustScore.getScore(owner.address);

      expect(score).to.equal(50); // Starting score
    });

    it("Should not reinitialize existing score", async function () {
      await trustScore.initializeScore(owner.address);
      await trustScore.initializeScore(owner.address);

      const score = await trustScore.getScore(owner.address);
      expect(score).to.equal(50); // Should remain 50
    });
  });
});
