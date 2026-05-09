const express = require("express");
const router = express.Router();
const {
  createProposal,
  getAllProposals,
  getProposal,
  updateProposal,
  deleteProposal,
  submitProposal,
  getUserProposals,
  scoreProposal,
  improveProposal,
} = require("../controllers/proposalController");
const { protect } = require("../middleware/auth");

// Public routes
router.get("/", getAllProposals);
router.get("/:id", getProposal);

// Protected routes (authenticated users only)
router.post("/", protect, createProposal);
router.put("/:id", protect, updateProposal);
router.delete("/:id", protect, deleteProposal);
router.put("/:id/submit", protect, submitProposal);
router.get("/user/my-proposals", protect, getUserProposals);

// AI routes
router.post("/:id/ai-score", protect, scoreProposal);
router.post("/:id/ai-improve", protect, improveProposal);

module.exports = router;
