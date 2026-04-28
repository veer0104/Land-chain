const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("LandRegistry", function () {
  let landRegistry;
  let admin, user1, user2;

  beforeEach(async function () {
    [admin, user1, user2] = await ethers.getSigners();
    const LandRegistry = await ethers.getContractFactory("LandRegistry");
    landRegistry = await LandRegistry.deploy();
    await landRegistry.waitForDeployment();
  });

  it("Should set admin on deployment", async function () {
    expect(await landRegistry.admin()).to.equal(admin.address);
  });

  it("Should register a property", async function () {
    await landRegistry.connect(user1).registerProperty(
      "Pune, Maharashtra",
      "QmTestHash123",
      1200,
      "Residential"
    );
    expect(await landRegistry.propertyCount()).to.equal(1);
    const prop = await landRegistry.getProperty(1);
    expect(prop.owner).to.equal(user1.address);
    expect(prop.approved).to.equal(false);
  });

  it("Should allow admin to approve property", async function () {
    await landRegistry.connect(user1).registerProperty("Pune", "QmHash", 500, "Commercial");
    await landRegistry.connect(admin).approveProperty(1);
    const prop = await landRegistry.getProperty(1);
    expect(prop.approved).to.equal(true);
  });

  it("Should NOT allow non-admin to approve", async function () {
    await landRegistry.connect(user1).registerProperty("Pune", "QmHash", 500, "Commercial");
    await expect(
      landRegistry.connect(user2).approveProperty(1)
    ).to.be.revertedWith("Only admin can perform this action");
  });

  it("Should transfer ownership", async function () {
    await landRegistry.connect(user1).registerProperty("Pune", "QmHash", 500, "Residential");
    await landRegistry.connect(admin).approveProperty(1);
    await landRegistry.connect(user1).transferOwnership(1, user2.address);
    const prop = await landRegistry.getProperty(1);
    expect(prop.owner).to.equal(user2.address);
  });

  it("Should record transfer history", async function () {
    await landRegistry.connect(user1).registerProperty("Pune", "QmHash", 500, "Residential");
    await landRegistry.connect(admin).approveProperty(1);
    await landRegistry.connect(user1).transferOwnership(1, user2.address);
    const history = await landRegistry.getTransferHistory(1);
    expect(history.length).to.equal(1);
    expect(history[0].from).to.equal(user1.address);
    expect(history[0].to).to.equal(user2.address);
  });

  it("Should NOT transfer unapproved property", async function () {
    await landRegistry.connect(user1).registerProperty("Pune", "QmHash", 500, "Residential");
    await expect(
      landRegistry.connect(user1).transferOwnership(1, user2.address)
    ).to.be.revertedWith("Property must be approved before transfer");
  });
});
