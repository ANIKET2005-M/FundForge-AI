import React, { useState } from "react";
import { proposalAPI, aiAPI } from "../utils/api";

const initialFormData = {
  title: "",
  problem: "",
  solution: "",
  category: "technology",
  budget: "",
};

function ProposalForm({ onSuccess, onCancel }) {
  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.title.trim() || !formData.problem.trim() || !formData.solution.trim() || !formData.budget) {
      setError("Please complete title, problem, solution, and budget first.");
      return false;
    }

    if (parseInt(formData.budget) < 1000) {
      setError("Budget must be at least $1,000.");
      return false;
    }

    return true;
  };

  const buildProposalPayload = () => ({
    title: formData.title,
    description: `Problem:\n${formData.problem}\n\nSolution:\n${formData.solution}`,
    category: formData.category,
    budget: parseInt(formData.budget),
    targetAmount: parseInt(formData.budget),
  });

  const handleImproveWithAI = async () => {
    setSuccess("");
    setError("");

    if (!validateForm()) {
      return;
    }

    setAiLoading(true);

    try {
      const response = await aiAPI.improveDraft({
        title: formData.title,
        problem: formData.problem,
        solution: formData.solution,
        budget: parseInt(formData.budget),
        category: formData.category,
      });
      const improved = response.data.data;

      setFormData((prev) => ({
        ...prev,
        title: improved.title || prev.title,
        problem: improved.problem || prev.problem,
        solution: improved.solution || prev.solution,
      }));
      setSuccess("Proposal improved with AI.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to improve proposal with AI.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    setError("");

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await proposalAPI.create(buildProposalPayload());
      setSuccess("Proposal created successfully.");
      setFormData(initialFormData);

      if (onSuccess) {
        onSuccess(response.data.proposal);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create proposal.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card w-full max-w-2xl">
      <h2 className="text-xl font-bold text-white">Create proposal</h2>
      <p className="mt-1 text-sm text-slate-400">
        Draft the core details investors need to review your idea.
      </p>

      {success && (
        <div className="mt-5 rounded-md border border-emerald-300/20 bg-emerald-400/10 p-3 text-sm font-medium text-emerald-300">
          {success}
        </div>
      )}

      {error && (
        <div className="mt-5 rounded-md border border-rose-300/20 bg-rose-400/10 p-3 text-sm font-medium text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label htmlFor="title" className="mb-2 block text-sm font-semibold text-slate-200">
            Title
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="input-field"
            placeholder="AI-powered healthcare platform"
            required
          />
        </div>

        <div>
          <label htmlFor="problem" className="mb-2 block text-sm font-semibold text-slate-200">
            Problem
          </label>
          <textarea
            id="problem"
            name="problem"
            value={formData.problem}
            onChange={handleChange}
            className="input-field min-h-28"
            placeholder="What problem are you solving?"
            required
          />
        </div>

        <div>
          <label htmlFor="solution" className="mb-2 block text-sm font-semibold text-slate-200">
            Solution
          </label>
          <textarea
            id="solution"
            name="solution"
            value={formData.solution}
            onChange={handleChange}
            className="input-field min-h-28"
            placeholder="How does your solution work?"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="mb-2 block text-sm font-semibold text-slate-200">
              Category
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="input-field"
            >
              <option value="technology">Technology</option>
              <option value="healthcare">Healthcare</option>
              <option value="finance">Finance</option>
              <option value="education">Education</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="budget" className="mb-2 block text-sm font-semibold text-slate-200">
              Budget
            </label>
            <input
              type="number"
              id="budget"
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              className="input-field"
              placeholder="50000"
              min="1000"
              required
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={loading || aiLoading}
              className="btn-outline"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={handleImproveWithAI}
            disabled={loading || aiLoading}
            className="btn-outline"
          >
            {aiLoading ? "Improving..." : "Improve with AI"}
          </button>
          <button type="submit" disabled={loading || aiLoading} className="btn-primary">
            {loading ? "Creating..." : "Create Proposal"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ProposalForm;
