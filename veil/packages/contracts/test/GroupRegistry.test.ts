import { expect } from "chai";
import { ethers } from "hardhat";

describe("GroupRegistry", function () {
  let groupRegistry: any;
  let owner: any;
  let addr1: any;
  let addr2: any;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const GroupRegistry = await ethers.getContractFactory("GroupRegistry");
    groupRegistry = await GroupRegistry.deploy();
    await groupRegistry.deployed();
  });

  describe("Group Creation", function () {
    it("Should create a group", async function () {
      const tx = await groupRegistry.createGroup(
        "Roommates",
        "Shared apartment expenses"
      );

      expect(tx).to.emit(groupRegistry, "GroupCreated");
      expect(await groupRegistry.getGroupCount()).to.equal(1);
    });

    it("Should set creator as initial member", async function () {
      await groupRegistry.createGroup("Roommates", "Shared apartment expenses");

      expect(await groupRegistry.isMember(0, owner.address)).to.be.true;
    });
  });

  describe("Member Management", function () {
    beforeEach(async function () {
      await groupRegistry.createGroup("Roommates", "Shared apartment expenses");
    });

    it("Should add a member", async function () {
      const tx = await groupRegistry.addMember(0, addr1.address);

      expect(tx).to.emit(groupRegistry, "MemberAdded");
      expect(await groupRegistry.isMember(0, addr1.address)).to.be.true;
    });

    it("Should prevent non-creator from adding members", async function () {
      await expect(
        groupRegistry.connect(addr1).addMember(0, addr2.address)
      ).to.be.revertedWithCustomError(groupRegistry, "NotGroupCreator");
    });

    it("Should remove a member", async function () {
      await groupRegistry.addMember(0, addr1.address);
      const tx = await groupRegistry.removeMember(0, addr1.address);

      expect(tx).to.emit(groupRegistry, "MemberRemoved");
      expect(await groupRegistry.isMember(0, addr1.address)).to.be.false;
    });
  });

  describe("Member Query", function () {
    beforeEach(async function () {
      await groupRegistry.createGroup("Roommates", "Shared apartment expenses");
      await groupRegistry.addMember(0, addr1.address);
      await groupRegistry.addMember(0, addr2.address);
    });

    it("Should return all members", async function () {
      const members = await groupRegistry.getGroupMembers(0);

      expect(members.length).to.equal(3); // owner + addr1 + addr2
      expect(members).to.include(owner.address);
      expect(members).to.include(addr1.address);
      expect(members).to.include(addr2.address);
    });
  });
});
