const express = require("express");
const router = express.Router();
const {
  scoreProposal,
  improveProposal,
  improveDraftProposal,
  getInvestmentInsights,
  generateSummary,
} = require("../controllers/aiController");
const { protect } = require("../middleware/auth");

// AI Routes
router.post("/score-proposal/:proposalId", protect, scoreProposal);
router.post("/improve-proposal/:proposalId", protect, improveProposal);
router.post("/improve-draft", protect, improveDraftProposal);
router.post("/insights/:proposalId", getInvestmentInsights);
router.post("/summary/:proposalId", generateSummary);

module.exports = router;
