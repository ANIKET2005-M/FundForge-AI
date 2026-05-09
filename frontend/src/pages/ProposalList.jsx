import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fundingAPI, proposalAPI } from "../utils/api";

const filters = ["All", "Funding", "Draft", "Funded"];

function ProposalList() {
  const navigate = useNavigate();
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [fundingProposal, setFundingProposal] = useState(null);
  const [fundAmount, setFundAmount] = useState("");
  const [fundingLoading, setFundingLoading] = useState(false);
  const [fundingMessage, setFundingMessage] = useState("");

  useEffect(() => {
    fetchProposals();
  }, []);

  const fetchProposals = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await proposalAPI.getAll({ sortBy: "newest" });
      setProposals(response.data.proposals || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load proposals.");
    } finally {
      setLoading(false);
    }
  };

  const visibleProposals = useMemo(() => {
    const search = query.trim().toLowerCase();

    return proposals.filter((proposal) => {
      const normalizedStatus = getDisplayStatus(proposal);
      const matchesFilter = activeFilter === "All" || normalizedStatus === activeFilter;
      const matchesSearch =
        !search ||
        proposal.title?.toLowerCase().includes(search) ||
        proposal.category?.toLowerCase().includes(search);

      return matchesFilter && matchesSearch;
    });
  }, [proposals, query, activeFilter]);

  const openFundingModal = (proposal) => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    setFundingProposal(proposal);
    setFundAmount("");
    setFundingMessage("");
  };

  const closeFundingModal = () => {
    setFundingProposal(null);
    setFundAmount("");
    setFundingMessage("");
  };

  const handleFund = async (e) => {
    e.preventDefault();

    if (!fundingProposal) return;

    setFundingLoading(true);
    setFundingMessage("");

    try {
      await fundingAPI.fund({
        proposalId: fundingProposal._id,
        amount: Number(fundAmount),
      });

      setFundingMessage("Funding successful.");
      await fetchProposals();

      setTimeout(() => {
        closeFundingModal();
      }, 1000);
    } catch (err) {
      setFundingMessage(err.response?.data?.message || "Funding failed.");
    } finally {
      setFundingLoading(false);
    }
  };

  return (
    <div className="page-shell py-10">
      <div className="mb-6">
        <p className="section-label mb-2">Proposals</p>
        <h1 className="text-3xl font-bold tracking-tight text-white">Browse funding opportunities</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Active proposals raising capital across categories. Search by title or category, compare AI score, then view details or fund.
        </p>
      </div>

      <section className="rounded-lg border border-white/10 bg-[#071122]/90 p-5 shadow-xl shadow-black/20">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input-field pr-10"
              placeholder="Search by title or category..."
            />
            <span className="pointer-events-none absolute right-3 top-2.5 text-slate-500">⌕</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-md px-4 py-2 text-sm font-semibold transition hover:-translate-y-0.5 ${
                  activeFilter === filter
                    ? "bg-cyan-400 text-slate-950"
                    : "border border-white/10 bg-white/5 text-slate-300 hover:border-cyan-300/50 hover:text-white"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-md border border-rose-300/20 bg-rose-400/10 p-3 text-sm font-medium text-rose-300">
            {error}
          </div>
        )}

        {loading ? (
          <ListingSkeleton />
        ) : visibleProposals.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibleProposals.map((proposal) => (
              <ProposalCard
                key={proposal._id}
                proposal={proposal}
                onFund={() => openFundingModal(proposal)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-white/10 p-10 text-center">
            <h2 className="text-lg font-semibold text-white">No proposals found</h2>
            <p className="mt-2 text-sm text-slate-400">Try a different search or funding status.</p>
          </div>
        )}
      </section>

      {fundingProposal && (
        <FundingModal
          proposal={fundingProposal}
          amount={fundAmount}
          message={fundingMessage}
          loading={fundingLoading}
          onAmountChange={setFundAmount}
          onClose={closeFundingModal}
          onSubmit={handleFund}
        />
      )}
    </div>
  );
}

function ProposalCard({ proposal, onFund }) {
  const fundedAmount = proposal.fundedAmount || 0;
  const targetAmount = proposal.targetAmount || proposal.budget || 0;
  const progress = targetAmount ? (fundedAmount / targetAmount) * 100 : 0;
  const status = getDisplayStatus(proposal);
  const isFullyFunded = status === "Funded";
  const daysLeft = status === "Draft" ? "--" : `${getDaysLeft(proposal)} days`;

  return (
    <article className="flex h-full flex-col rounded-lg border border-white/10 bg-[#091528] p-5 shadow-lg shadow-black/20 transition hover:-translate-y-1 hover:border-cyan-300/40">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-cyan-300">
            {proposal.category || "General"}
          </p>
          <h2 className="mt-2 line-clamp-2 text-lg font-bold text-white">{proposal.title}</h2>
          <p className="mt-2 text-sm text-slate-400">
            by {proposal.creator?.name || proposal.founder || "Test User"}
          </p>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="grid grid-cols-2 gap-5 text-sm">
        <InfoBlock label="Budget" value={formatMoney(proposal.budget || targetAmount)} />
        <InfoBlock label="AI Score" value={proposal.aiScore ? `${proposal.aiScore}/100` : "Not scored"} accent="text-sky-300" />
        <InfoBlock label="Raised" value={`${formatMoney(fundedAmount)} (${Math.round(progress)}%)`} />
        <InfoBlock label="Days Left" value={daysLeft} />
      </div>

      <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-teal-300 to-cyan-400"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <Link to={`/proposal/${proposal._id}`} className="btn-outline">
          View Details
        </Link>
        <button
          type="button"
          onClick={onFund}
          disabled={isFullyFunded}
          className="btn-secondary"
        >
          {isFullyFunded ? "Funded" : "Fund"}
        </button>
      </div>
    </article>
  );
}

function FundingModal({ proposal, amount, message, loading, onAmountChange, onClose, onSubmit }) {
  const remaining = Math.max((proposal.targetAmount || proposal.budget || 0) - (proposal.fundedAmount || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur">
      <div className="w-full max-w-md rounded-lg border border-white/10 bg-[#071122] shadow-2xl">
        <div className="border-b border-white/10 p-5">
          <p className="section-label mb-2">Fund proposal</p>
          <h2 className="text-xl font-bold text-white">{proposal.title}</h2>
          <p className="mt-2 text-sm text-slate-400">Remaining: {formatMoney(remaining)}</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 p-5">
          {message && (
            <div
              className={`rounded-md border p-3 text-sm font-medium ${
                message === "Funding successful."
                  ? "border-emerald-300/20 bg-emerald-400/10 text-emerald-300"
                  : "border-rose-300/20 bg-rose-400/10 text-rose-300"
              }`}
            >
              {message}
            </div>
          )}

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-200">Amount</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => onAmountChange(e.target.value)}
              className="input-field"
              min="100"
              max={remaining}
              placeholder="1000"
              required
            />
          </label>

          <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
            <button type="button" onClick={onClose} className="btn-outline" disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn-secondary" disabled={loading}>
              {loading ? "Funding..." : "Fund"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function InfoBlock({ label, value, accent = "text-white" }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className={`mt-1 font-bold ${accent}`}>{value}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const classes = {
    Funding: "border-emerald-300/20 bg-emerald-400/10 text-emerald-300",
    Draft: "border-amber-300/20 bg-amber-400/10 text-amber-300",
    Funded: "border-cyan-300/20 bg-cyan-400/10 text-cyan-300",
  };

  return (
    <span className={`rounded-md border px-2.5 py-1 text-xs font-bold ${classes[status] || classes.Draft}`}>
      {status}
    </span>
  );
}

function ListingSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {[1, 2, 3].map((item) => (
        <div key={item} className="rounded-lg border border-white/10 bg-[#091528] p-5">
          <div className="loading-shimmer h-4 w-24" />
          <div className="loading-shimmer mt-4 h-6 w-3/4" />
          <div className="mt-6 grid grid-cols-2 gap-5">
            <div className="loading-shimmer h-12" />
            <div className="loading-shimmer h-12" />
            <div className="loading-shimmer h-12" />
            <div className="loading-shimmer h-12" />
          </div>
          <div className="loading-shimmer mt-5 h-2 w-full" />
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="loading-shimmer h-10" />
            <div className="loading-shimmer h-10" />
          </div>
        </div>
      ))}
    </div>
  );
}

function getDisplayStatus(proposal) {
  if ((proposal.fundedAmount || 0) >= (proposal.targetAmount || proposal.budget || 0)) return "Funded";
  if (proposal.status === "draft") return "Draft";
  return "Funding";
}

function getDaysLeft(proposal) {
  const created = proposal.createdAt ? new Date(proposal.createdAt) : new Date();
  const deadline = new Date(created);
  deadline.setDate(deadline.getDate() + 30);
  const diff = Math.ceil((deadline - new Date()) / (1000 * 60 * 60 * 24));
  return Math.max(diff, 0);
}

function formatMoney(value) {
  return `$${Math.round(value || 0).toLocaleString("en-IN")}`;
}

export default ProposalList;
