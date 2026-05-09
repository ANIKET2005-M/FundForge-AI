const axios = require("axios");
const Proposal = require("../models/Proposal");

// Initialize OpenAI API
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";

// Helper function to call OpenAI with retry logic
const callOpenAI = async (messages, maxTokens = 500) => {
  try {
    const response = await axios.post(
      OPENAI_API_URL,
      {
        model: "gpt-3.5-turbo",
        messages,
        temperature: 0.7,
        max_tokens: maxTokens,
      },
      {
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );
    return response.data.choices[0].message.content;
  } catch (error) {
    if (error.response?.status === 429) {
      throw new Error(
        "OpenAI API rate limited. Please wait and try again in a few minutes."
      );
    }
    if (error.response?.status === 401) {
      throw new Error("Invalid OpenAI API key. Check your .env file.");
    }
    throw error;
  }
};

// Mock data function (for testing without OpenAI)
const getMockScore = (proposal) => {
  const scores = {
    healthcare: 85,
    technology: 78,
    finance: 82,
    education: 76,
    other: 70,
  };

  const baseScore = scores[proposal.category] || 70;
  const variance = Math.floor(Math.random() * 15) - 7;
  const score = Math.max(0, Math.min(100, baseScore + variance));

  return {
    score,
    reasoning: `This ${proposal.category} proposal shows strong market potential and clear execution plan. The requested budget of $${proposal.budget} is realistic for the scope.`,
    strengths: [
      "Clear market opportunity identified",
      "Realistic budget and timeline",
      "Strong value proposition",
    ],
    weaknesses: [
      "Could provide more competitive analysis",
      "Need clearer milestone definitions",
    ],
  };
};

const getMockImprovement = (proposal) => {
  return {
    improvedDescription: `${proposal.description}\n\n[Enhanced by AI] This innovative solution addresses a significant market opportunity. With our proven approach and experienced team, we're positioned to capture significant market share. We're seeking $${proposal.targetAmount} to scale operations and reach profitability within 18 months.`,
    improvements: [
      "Added specific value metrics",
      "Improved market positioning language",
      "Enhanced investor appeal",
    ],
    keyPoints: [
      "Large addressable market with growth trajectory",
      "Proven business model with early traction",
      "Experienced team with relevant expertise",
    ],
  };
};

const getMockDraftImprovement = ({ title, problem, solution, budget }) => {
  return {
    title,
    problem: `${problem.trim()}\n\nThis challenge creates measurable friction for customers and leaves a clear opening for a focused, scalable solution.`,
    solution: `${solution.trim()}\n\nWith a funding budget of $${budget}, the proposal can prioritize product validation, customer acquisition, and operational milestones that make progress easier for investors to evaluate.`,
  };
};

const getMockInsights = (proposal) => {
  const verdicts = ["Highly Recommended", "Recommended", "Moderate", "Risky"];
  const verdict = verdicts[Math.floor(Math.random() * verdicts.length)];

  return {
    verdict,
    roiAssessment: `Expected 100-150% ROI within 3-5 years based on market growth and competitive positioning`,
    riskFactors: [
      "Market competition from established players",
      "Regulatory and compliance challenges",
      "Team execution and hiring risks",
    ],
    idealInvestorProfile: `${proposal.category} focused VCs with 3-10 year investment horizon and sector expertise`,
    milestones: [
      `MVP Launch: 6 months`,
      `First customers: 12 months`,
      `Break-even: 24 months`,
      `Series A funding: 30 months`,
    ],
  };
};

// @desc    Score proposal using AI
// @route   POST /api/ai/score-proposal/:proposalId
// @access  Private
exports.scoreProposal = async (req, res) => {
  try {
    const { proposalId } = req.params;
    const { useMock } = req.query; // ?useMock=true to use mock data

    // Find proposal
    const proposal = await Proposal.findById(proposalId);
    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: "Proposal not found",
      });
    }

    // Use mock data if requested or if no API key
    if (useMock === "true" || !OPENAI_API_KEY || OPENAI_API_KEY.includes("your")) {
      const mockData = getMockScore(proposal);
      proposal.aiScore = mockData.score;
      proposal.aiRecommendation = mockData.reasoning;
      proposal.improvementSuggestions = mockData.weaknesses;
      await proposal.save();

      return res.status(200).json({
        success: true,
        message: "Proposal scored successfully (Mock Data)",
        data: {
          ...mockData,
          proposal,
        },
      });
    }

    // Real OpenAI call
    const prompt = `
    Analyze this business proposal and provide a score from 0-100 based on:
    1. Market potential (0-25 points)
    2. Feasibility (0-25 points)
    3. Innovation (0-25 points)
    4. Business model clarity (0-25 points)

    Proposal Details:
    Title: ${proposal.title}
    Description: ${proposal.description}
    Budget: $${proposal.budget}
    Target Funding: $${proposal.targetAmount}
    Category: ${proposal.category}

    Please respond in JSON format ONLY with:
    {
      "score": <number 0-100>,
      "reasoning": "<brief explanation of score>",
      "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
      "weaknesses": ["<weakness 1>", "<weakness 2>"]
    }
    `;

    const aiContent = await callOpenAI([
      {
        role: "system",
        content:
          "You are an expert business analyst specializing in evaluating startup proposals.",
      },
      {
        role: "user",
        content: prompt,
      },
    ]);

    const parsedResponse = JSON.parse(aiContent);
    proposal.aiScore = parsedResponse.score;
    proposal.aiRecommendation = parsedResponse.reasoning;
    proposal.improvementSuggestions = parsedResponse.weaknesses;
    await proposal.save();

    res.status(200).json({
      success: true,
      message: "Proposal scored successfully",
      data: {
        score: parsedResponse.score,
        reasoning: parsedResponse.reasoning,
        strengths: parsedResponse.strengths,
        weaknesses: parsedResponse.weaknesses,
        proposal,
      },
    });
  } catch (error) {
    console.error("AI Score Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Error scoring proposal with AI",
    });
  }
};

// @desc    Improve proposal text using AI
// @route   POST /api/ai/improve-proposal/:proposalId
// @access  Private
exports.improveProposal = async (req, res) => {
  try {
    const { proposalId } = req.params;
    const { useMock } = req.query;

    // Find proposal
    const proposal = await Proposal.findById(proposalId);
    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: "Proposal not found",
      });
    }

    // Check if user is creator
    if (proposal.creator.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to improve this proposal",
      });
    }

    // Use mock data if requested
    if (useMock === "true" || !OPENAI_API_KEY || OPENAI_API_KEY.includes("your")) {
      const mockData = getMockImprovement(proposal);
      proposal.description = mockData.improvedDescription;
      proposal.improvementSuggestions = mockData.improvements;
      await proposal.save();

      return res.status(200).json({
        success: true,
        message: "Proposal improved successfully (Mock Data)",
        data: {
          ...mockData,
          proposal,
        },
      });
    }

    // Real OpenAI call
    const prompt = `
    Improve and enhance this business proposal description to make it more compelling and professional for investors.
    Keep it concise but impactful. Maintain the core idea but improve clarity, appeal, and professionalism.

    Original Description:
    "${proposal.description}"

    Please provide:
    1. An improved version of the description (2-3 paragraphs)
    2. 3-5 specific improvement suggestions made
    3. Key talking points for investors

    Respond in JSON format:
    {
      "improvedDescription": "<improved text>",
      "improvements": ["<improvement 1>", "<improvement 2>", "<improvement 3>"],
      "keyPoints": ["<point 1>", "<point 2>", "<point 3>"]
    }
    `;

    const aiContent = await callOpenAI([
      {
        role: "system",
        content:
          "You are a professional business writer and pitch coach specializing in helping entrepreneurs refine their proposals.",
      },
      {
        role: "user",
        content: prompt,
      },
    ]);

    const parsedResponse = JSON.parse(aiContent);
    proposal.description = parsedResponse.improvedDescription;
    proposal.improvementSuggestions = parsedResponse.improvements;
    await proposal.save();

    res.status(200).json({
      success: true,
      message: "Proposal improved successfully",
      data: {
        improvedDescription: parsedResponse.improvedDescription,
        improvements: parsedResponse.improvements,
        keyPoints: parsedResponse.keyPoints,
        proposal,
      },
    });
  } catch (error) {
    console.error("AI Improve Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Error improving proposal with AI",
    });
  }
};

// @desc    Improve unsaved proposal draft text using AI
// @route   POST /api/ai/improve-draft
// @access  Private
exports.improveDraftProposal = async (req, res) => {
  try {
    const { title, problem, solution, budget, category = "technology" } = req.body;
    const { useMock } = req.query;

    if (!title || !problem || !solution || !budget) {
      return res.status(400).json({
        success: false,
        message: "Please provide title, problem, solution, and budget",
      });
    }

    if (useMock === "true" || !OPENAI_API_KEY || OPENAI_API_KEY.includes("your")) {
      return res.status(200).json({
        success: true,
        message: "Draft improved successfully (Mock Data)",
        data: getMockDraftImprovement({ title, problem, solution, budget }),
      });
    }

    const prompt = `
    Improve this funding proposal draft for investor review.
    Keep the founder's core idea intact, but make the problem and solution clearer, more credible, and more compelling.

    Title: ${title}
    Category: ${category}
    Budget: $${budget}
    Problem: ${problem}
    Solution: ${solution}

    Respond in JSON format ONLY:
    {
      "title": "<improved or unchanged title>",
      "problem": "<improved problem statement>",
      "solution": "<improved solution statement>"
    }
    `;

    const aiContent = await callOpenAI([
      {
        role: "system",
        content:
          "You are a professional startup proposal editor helping founders prepare concise, investor-ready funding proposals.",
      },
      {
        role: "user",
        content: prompt,
      },
    ]);

    const parsedResponse = JSON.parse(aiContent);

    res.status(200).json({
      success: true,
      message: "Draft improved successfully",
      data: parsedResponse,
    });
  } catch (error) {
    console.error("AI Draft Improve Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Error improving draft with AI",
    });
  }
};

// @desc    Generate AI-powered investment insights
// @route   POST /api/ai/insights/:proposalId
// @access  Public
exports.getInvestmentInsights = async (req, res) => {
  try {
    const { proposalId } = req.params;
    const { useMock } = req.query;

    const proposal = await Proposal.findById(proposalId).populate(
      "creator",
      "name company"
    );
    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: "Proposal not found",
      });
    }

    // Use mock data if requested
    if (useMock === "true" || !OPENAI_API_KEY || OPENAI_API_KEY.includes("your")) {
      const mockData = getMockInsights(proposal);
      return res.status(200).json({
        success: true,
        message: "Investment insights generated (Mock Data)",
        data: mockData,
      });
    }

    // Real OpenAI call
    const prompt = `
    Provide investment insights and financial analysis for this proposal:

    Title: ${proposal.title}
    Description: ${proposal.description}
    Requested Budget: $${proposal.budget}
    Target Funding: $${proposal.targetAmount}
    Category: ${proposal.category}
    Already Funded: $${proposal.fundedAmount}

    Please analyze and provide in JSON:
    {
      "verdict": "<Highly Recommended / Recommended / Moderate / Risky>",
      "roiAssessment": "<assessment>",
      "riskFactors": ["<risk 1>", "<risk 2>"],
      "idealInvestorProfile": "<profile>",
      "milestones": ["<milestone 1>", "<milestone 2>"]
    }
    `;

    const aiContent = await callOpenAI([
      {
        role: "system",
        content:
          "You are a venture capital investment analyst with expertise in evaluating startup proposals.",
      },
      {
        role: "user",
        content: prompt,
      },
    ]);

    const parsedResponse = JSON.parse(aiContent);

    res.status(200).json({
      success: true,
      message: "Investment insights generated",
      data: parsedResponse,
    });
  } catch (error) {
    console.error("AI Insights Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Error generating investment insights",
    });
  }
};

// @desc    Generate proposal summary using AI
// @route   POST /api/api/summary/:proposalId
// @access  Public
exports.generateSummary = async (req, res) => {
  try {
    const { proposalId } = req.params;
    const { useMock } = req.query;

    const proposal = await Proposal.findById(proposalId);
    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: "Proposal not found",
      });
    }

    // Mock summary
    if (useMock === "true" || !OPENAI_API_KEY || OPENAI_API_KEY.includes("your")) {
      const mockSummary = `Executive Summary: ${proposal.title}. ${proposal.description.substring(0, 200)}... We are seeking $${proposal.targetAmount} in funding to execute our plan and capture significant market share. With our experienced team and proven approach, we project reaching profitability within 24 months.`;

      return res.status(200).json({
        success: true,
        message: "Summary generated successfully (Mock Data)",
        data: {
          summary: mockSummary,
        },
      });
    }

    // Real OpenAI call
    const prompt = `
    Create a concise executive summary for this proposal:

    Title: ${proposal.title}
    Description: ${proposal.description}
    Budget: $${proposal.budget}
    Target Funding: $${proposal.targetAmount}
    Category: ${proposal.category}

    Generate a professional executive summary (2-3 paragraphs, max 250 words).
    Format as plain text.
    `;

    const summary = await callOpenAI([
      {
        role: "system",
        content:
          "You are an expert business proposal writer creating executive summaries for investment pitches.",
      },
      {
        role: "user",
        content: prompt,
      },
    ]);

    res.status(200).json({
      success: true,
      message: "Summary generated successfully",
      data: {
        summary,
      },
    });
  } catch (error) {
    console.error("AI Summary Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Error generating summary",
    });
  }
};
