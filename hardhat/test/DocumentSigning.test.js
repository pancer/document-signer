const { expect } = require("chai");
const { ethers } = require("hardhat");
const { anyValue } = require("@nomicfoundation/hardhat-chai-matchers/withArgs");
const crypto = require("crypto");

describe("DocumentSigning", function () {
  let documentSigning;
  let owner, user1, user2, user3;
  
  beforeEach(async function () {
    // Get signers
    [owner, user1, user2, user3] = await ethers.getSigners();
    
    // Deploy contract
    const DocumentSigning = await ethers.getContractFactory("DocumentSigning");
    documentSigning = await DocumentSigning.deploy();
    await documentSigning.waitForDeployment();
  });
  
  describe("Deployment", function () {
    it("Should deploy successfully", async function () {
      expect(await documentSigning.getAddress()).to.be.properAddress;
    });
  });
  
  describe("Document Signing", function () {
    it("Should sign a document and verify existence", async function () {
      // Create a test document hash
      const documentHash = "0x" + crypto.randomBytes(32).toString("hex");
      
      // Sign document
      await expect(documentSigning.connect(user1).signDocument(documentHash))
        .to.emit(documentSigning, "DocumentSigned")
        .withArgs(documentHash, user1.address, anyValue);
      
      // Verify document exists
      expect(await documentSigning.exists(documentHash)).to.be.true;
      
      // Get document details
      const [signer, timestamp] = await documentSigning.getDocument(documentHash);
      expect(signer).to.equal(user1.address);
      expect(timestamp).to.be.gt(0);
    });
    
    it("Should prevent duplicate signing", async function () {
      const documentHash = "0x" + crypto.randomBytes(32).toString("hex");
      
      // Sign document first time
      await documentSigning.connect(user1).signDocument(documentHash);
      
      // Try to sign again - should fail
      await expect(
        documentSigning.connect(user1).signDocument(documentHash)
      ).to.be.revertedWithCustomError(documentSigning, "AlreadySigned");
    });
    
    it("Should prevent empty hash signing", async function () {
      await expect(
        documentSigning.connect(user1).signDocument(ethers.ZeroHash)
      ).to.be.revertedWithCustomError(documentSigning, "EmptyHash");
    });
    
    it("Should allow different users to sign different documents", async function () {
      const hash1 = "0x" + crypto.randomBytes(32).toString("hex");
      const hash2 = "0x" + crypto.randomBytes(32).toString("hex");
      
      // User1 signs hash1
      await documentSigning.connect(user1).signDocument(hash1);
      
      // User2 signs hash2
      await documentSigning.connect(user2).signDocument(hash2);
      
      // Verify both documents exist with correct signers
      const [signer1] = await documentSigning.getDocument(hash1);
      const [signer2] = await documentSigning.getDocument(hash2);
      
      expect(signer1).to.equal(user1.address);
      expect(signer2).to.equal(user2.address);
    });
    
    it("Should revert when getting non-existent document", async function () {
      const nonExistentHash = "0x" + crypto.randomBytes(32).toString("hex");
      
      await expect(
        documentSigning.getDocument(nonExistentHash)
      ).to.be.revertedWithCustomError(documentSigning, "NotFound");
    });
  });
  
  describe("Edge Cases", function () {
    it("Should handle maximum hash values", async function () {
      const maxHash = "0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff";
      
      await documentSigning.connect(user1).signDocument(maxHash);
      expect(await documentSigning.exists(maxHash)).to.be.true;
    });
    
    it("Should handle multiple rapid signings", async function () {
      const hashes = Array.from({ length: 10 }, () => 
        "0x" + crypto.randomBytes(32).toString("hex")
      );
      
      // Sign all documents
      for (let i = 0; i < hashes.length; i++) {
        await documentSigning.connect(user1).signDocument(hashes[i]);
      }
      
      // Verify all exist
      for (const hash of hashes) {
        expect(await documentSigning.exists(hash)).to.be.true;
      }
    });
  });
  
  describe("Account Testing for UI", function () {
    it("Should provide funded accounts for UI testing", async function () {
      const signers = await ethers.getSigners();
      
      // Check that all accounts have sufficient balance
      for (let i = 0; i < signers.length; i++) {
        const balance = await signers[i].provider.getBalance(signers[i].address);
        expect(balance).to.be.gt(ethers.parseEther("1000")); // At least 1000 ETH
        console.log(`Account ${i}: ${signers[i].address} - Balance: ${ethers.formatEther(balance)} ETH`);
      }
    });
  });
});