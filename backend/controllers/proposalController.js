const Proposal = require("../models/Proposal");
const User = require("../models/User");

// @desc    Create a new proposal
// @route   POST /api/proposals
// @access  Private
exports.createProposal = async (req, res) => {
  try {
    const { title, description, category, budget, targetAmount } = req.body;

    // Validation
    if (!title || !description || !budget || !targetAmount) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Create proposal
    const proposal = await Proposal.create({
      title,
      description,
      category: category || "technology",
      budget,
      targetAmount,
      creator: req.user.id,
      status: "draft",
    });

    res.status(201).json({
      success: true,
      message: "Proposal created successfully",
      proposal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all proposals
// @route   GET /api/proposals
// @access  Public
exports.getAllProposals = async (req, res) => {
  try {
    const { status, category, sortBy } = req.query;
    let query = {};

    if (status) query.status = status;
    if (category) query.category = category;

    let proposals = Proposal.find(query).populate("creator", "name email company");

    if (sortBy === "newest") {
      proposals = proposals.sort({ createdAt: -1 });
    } else if (sortBy === "mostFunded") {
      proposals = proposals.sort({ fundedAmount: -1 });
    } else if (sortBy === "aiScore") {
      proposals = proposals.sort({ aiScore: -1 });
    }

    const result = await proposals;

    res.status(200).json({
      success: true,
      count: result.length,
      proposals: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single proposal
// @route   GET /api/proposals/:id
// @access  Public
exports.getProposal = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id).populate(
      "creator",
      "name email company"
    );

    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: "Proposal not found",
      });
    }

    res.status(200).json({
      success: true,
      proposal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update proposal
// @route   PUT /api/proposals/:id
// @access  Private
exports.updateProposal = async (req, res) => {
  try {
    let proposal = await Proposal.findById(req.params.id);

    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: "Proposal not found",
      });
    }

    // Check if user is the creator
    if (proposal.creator.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this proposal",
      });
    }

    // Only allow updates if status is draft
    if (proposal.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Only draft proposals can be updated",
      });
    }

    proposal = await Proposal.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Proposal updated successfully",
      proposal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete proposal
// @route   DELETE /api/proposals/:id
// @access  Private
exports.deleteProposal = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);

    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: "Proposal not found",
      });
    }

    // Check if user is the creator
    if (proposal.creator.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this proposal",
      });
    }

    await Proposal.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Proposal deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Submit proposal for review
// @route   PUT /api/proposals/:id/submit
// @access  Private
exports.submitProposal = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);

    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: "Proposal not found",
      });
    }

    if (proposal.creator.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to submit this proposal",
      });
    }

    if (proposal.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Only draft proposals can be submitted",
      });
    }

    proposal.status = "pending";
    await proposal.save();

    res.status(200).json({
      success: true,
      message: "Proposal submitted for review",
      proposal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get user's proposals
// @route   GET /api/proposals/user/my-proposals
// @access  Private
exports.getUserProposals = async (req, res) => {
  try {
    const proposals = await Proposal.find({ creator: req.user.id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: proposals.length,
      proposals,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    AI Score proposal (Mock - Replace with real AI API)
// @route   POST /api/proposals/:id/ai-score
// @access  Private
exports.scoreProposal = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);

    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: "Proposal not found",
      });
    }

    // Mock AI scoring (replace with real OpenAI API call)
    const score = Math.floor(Math.random() * 40) + 60; // Score between 60-100
    const recommendations = [
      "Consider adding more specific metrics",
      "Provide a clearer timeline",
      "Include market research data",
      "Define your unique value proposition",
    ];

    proposal.aiScore = score;
    proposal.aiRecommendation = `Your proposal has a score of ${score}/100. Here are the key recommendations:`;
    proposal.improvementSuggestions = recommendations.slice(
      0,
      Math.floor(Math.random() * 3) + 1
    );

    await proposal.save();

    res.status(200).json({
      success: true,
      message: "Proposal scored successfully",
      proposal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    AI Improve proposal (Mock - Replace with real AI API)
// @route   POST /api/proposals/:id/ai-improve
// @access  Private
exports.improveProposal = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);

    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: "Proposal not found",
      });
    }

    if (proposal.creator.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to improve this proposal",
      });
    }

    // Mock AI improvement (replace with real OpenAI API call)
    const improvedDescription = `${proposal.description}\n\n[AI-Enhanced Content]:\nThis proposal addresses a significant market opportunity with strong growth potential.`;

    proposal.description = improvedDescription;
    proposal.improvementSuggestions = [
      "Add competitive analysis",
      "Include ROI projections",
      "Specify team expertise",
    ];

    await proposal.save();

    res.status(200).json({
      success: true,
      message: "Proposal improved successfully",
      proposal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
