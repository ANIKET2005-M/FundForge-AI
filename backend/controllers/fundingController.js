const Funding = require("../models/Funding");
const Proposal = require("../models/Proposal");

// @desc    Fund a proposal
// @route   POST /api/funding
// @access  Private
exports.fundProposal = async (req, res) => {
  try {
    const { proposalId, amount, paymentMethod, message } = req.body;

    // Validation
    if (!proposalId || !amount) {
      return res.status(400).json({
        success: false,
        message: "Please provide proposal ID and amount",
      });
    }

    // Find proposal
    const proposal = await Proposal.findById(proposalId);
    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: "Proposal not found",
      });
    }

    // Check if already fully funded
    if (proposal.fundedAmount >= proposal.targetAmount) {
      return res.status(400).json({
        success: false,
        message: "Proposal is already fully funded",
      });
    }

    // Check if funder is the same as creator
    if (proposal.creator.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot fund your own proposal",
      });
    }

    // Check if funding would exceed target
    if (proposal.fundedAmount + amount > proposal.targetAmount) {
      return res.status(400).json({
        success: false,
        message: `Maximum funding amount is $${proposal.targetAmount - proposal.fundedAmount
          }`,
      });
    }

    // Create funding record
    const funding = await Funding.create({
      proposal: proposalId,
      funder: req.user.id,
      amount,
      paymentMethod: paymentMethod || "credit_card",
      message,
      status: "completed",
      transactionId: `TXN-${Date.now()}-${req.user.id}`,
    });

    // Update proposal funded amount
    proposal.fundedAmount += amount;

    // Add to funding history
    proposal.fundingHistory.push({
      funderId: req.user.id,
      amount,
      date: new Date(),
    });

    // Update status if fully funded
    if (proposal.fundedAmount >= proposal.targetAmount) {
      proposal.status = "funded";
    }

    await proposal.save();

    res.status(201).json({
      success: true,
      message: "Funding successful",
      funding,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all fundings
// @route   GET /api/funding
// @access  Public
exports.getAllFundings = async (req, res) => {
  try {
    const { status, sortBy } = req.query;
    let query = {};

    if (status) query.status = status;

    let fundings = Funding.find(query)
      .populate("proposal", "title budget targetAmount")
      .populate("funder", "name email company");

    if (sortBy === "newest") {
      fundings = fundings.sort({ createdAt: -1 });
    } else if (sortBy === "highest") {
      fundings = fundings.sort({ amount: -1 });
    }

    const result = await fundings;

    res.status(200).json({
      success: true,
      count: result.length,
      fundings: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get proposal fundings
// @route   GET /api/funding/proposal/:proposalId
// @access  Public
exports.getProposalFundings = async (req, res) => {
  try {
    const fundings = await Funding.find({ proposal: req.params.proposalId })
      .populate("funder", "name email company")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: fundings.length,
      fundings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get user's fundings
// @route   GET /api/funding/user/my-fundings
// @access  Private
exports.getUserFundings = async (req, res) => {
  try {
    const fundings = await Funding.find({ funder: req.user.id })
      .populate("proposal", "title budget targetAmount fundedAmount")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: fundings.length,
      fundings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single funding
// @route   GET /api/funding/:id
// @access  Public
exports.getFunding = async (req, res) => {
  try {
    const funding = await Funding.findById(req.params.id)
      .populate("proposal")
      .populate("funder", "name email company");

    if (!funding) {
      return res.status(404).json({
        success: false,
        message: "Funding record not found",
      });
    }

    res.status(200).json({
      success: true,
      funding,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Cancel funding
// @route   PUT /api/funding/:id/cancel
// @access  Private
exports.cancelFunding = async (req, res) => {
  try {
    const funding = await Funding.findById(req.params.id);

    if (!funding) {
      return res.status(404).json({
        success: false,
        message: "Funding record not found",
      });
    }

    // Check if user is the funder
    if (funding.funder.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this funding",
      });
    }

    // Only allow cancellation if pending
    if (funding.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending fundings can be cancelled",
      });
    }

    // Update funding status
    funding.status = "cancelled";
    await funding.save();

    // Update proposal
    const proposal = await Proposal.findById(funding.proposal);
    proposal.fundedAmount -= funding.amount;
    await proposal.save();

    res.status(200).json({
      success: true,
      message: "Funding cancelled successfully",
      funding,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
