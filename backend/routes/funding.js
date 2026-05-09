const express = require("express");
const router = express.Router();
const {
  fundProposal,
  getAllFundings,
  getProposalFundings,
  getUserFundings,
  getFunding,
  cancelFunding,
} = require("../controllers/fundingController");
const { protect } = require("../middleware/auth");

// Public routes
router.get("/", getAllFundings);
router.get("/proposal/:proposalId", getProposalFundings);
router.get("/:id", getFunding);

// Protected routes
router.post("/", protect, fundProposal);
router.get("/user/my-fundings", protect, getUserFundings);
router.put("/:id/cancel", protect, cancelFunding);

module.exports = router;
