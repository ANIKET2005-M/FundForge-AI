const mongoose = require("mongoose");

const proposalSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please provide a proposal title"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Please provide a description"],
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    category: {
      type: String,
      enum: ["technology", "healthcare", "finance", "education", "other"],
      default: "technology",
    },
    budget: {
      type: Number,
      required: [true, "Please provide a budget amount"],
      min: [1000, "Budget must be at least $1000"],
    },
    targetAmount: {
      type: Number,
      required: [true, "Please provide a target funding amount"],
      min: [1000, "Target amount must be at least $1000"],
    },
    fundedAmount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["draft", "pending", "approved", "funded", "rejected"],
      default: "draft",
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    aiScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    aiRecommendation: {
      type: String,
      default: null,
    },
    improvementSuggestions: [
      {
        type: String,
      },
    ],
    fundingHistory: [
      {
        funderId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        amount: Number,
        date: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Proposal", proposalSchema);
