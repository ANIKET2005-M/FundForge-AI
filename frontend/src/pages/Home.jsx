import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ProposalCard from "../components/ProposalCard";
import { proposalAPI } from "../utils/api";

function Home() {
  const navigate = useNavigate();
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchProposals();
  }, [filter]);

  const fetchProposals = async () => {
    try {
      setLoading(true);
      const response = await proposalAPI.getAll({
        status: filter === "all" ? null : filter,
        sortBy: "newest",
      });
      setProposals(response.data.proposals || []);
    } catch (error) {
      console.error("Error fetching proposals:", error);
    } finally {
      setLoading(false);
    }
  };

  const totalTarget = proposals.reduce((sum, proposal) => sum + (proposal.targetAmount || 0), 0);
  const totalRaised = proposals.reduce((sum, proposal) => sum + (proposal.fundedAmount || 0), 0);

  return (
    <div className="min-h-screen">
      <section className="border-b border-white/10">
        <div className="page-shell grid gap-10 py-16 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:py-24">
          <div>
            <p className="section-label mb-4">AI-assisted funding marketplace</p>
            <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-6xl">
              Investor-ready proposals, scored and funded faster.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-400">
              FundForge AI gives founders a polished funding workflow and helps investors compare traction, budgets, risk signals, and AI-backed analysis in one focused product.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => navigate("/register")} className="btn-primary">
                Start a Proposal
              </button>
              <button onClick={() => navigate("/proposals")} className="btn-outline">
                Browse Deals
              </button>
            </div>
          </div>

          <div className="glass-panel p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="section-label">Market snapshot</p>
                <h2 className="mt-2 text-xl font-semibold text-white">Live proposal pipeline</h2>
              </div>
              <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                Updated
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <SnapshotCard label="Active proposals" value={proposals.length} />
              <SnapshotCard label="Target capital" value={`$${totalTarget.toLocaleString()}`} />
              <SnapshotCard label="Raised" value={`$${totalRaised.toLocaleString()}`} accent="text-emerald-300" />
            </div>
            <div className="mt-5 rounded-md border border-white/10 bg-slate-950/50 p-4 text-sm leading-6 text-slate-400">
              Review deal status, AI score, funding progress, and founder details before opening a proposal.
            </div>
          </div>
        </div>
      </section>

      <section id="proposals" className="page-shell py-14">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="section-label mb-2">Opportunities</p>
            <h2 className="text-3xl font-bold text-white">Featured proposals</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {["all", "funded", "pending", "draft"].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`rounded-md px-3 py-2 text-sm font-semibold transition hover:-translate-y-0.5 ${
                  filter === status
                    ? "bg-cyan-400 text-slate-950"
                    : "border border-white/10 bg-white/5 text-slate-300 hover:border-cyan-300/60 hover:bg-white/10 hover:text-white"
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <ProposalSkeletonGrid />
        ) : proposals.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {proposals.map((proposal) => (
              <ProposalCard key={proposal._id} proposal={proposal} />
            ))}
          </div>
        ) : (
          <div className="glass-panel border-dashed py-16 text-center">
            <h3 className="text-lg font-semibold text-white">No proposals found</h3>
            <p className="mt-2 text-sm text-slate-400">Try another status filter or create the first proposal.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function SnapshotCard({ label, value, accent = "text-white" }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.04] p-4 transition hover:border-cyan-300/40 hover:bg-white/[0.07]">
      <p className="text-sm text-slate-400">{label}</p>
      <p className={`mt-2 text-2xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}

function ProposalSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {[1, 2, 3].map((item) => (
        <div key={item} className="card space-y-5">
          <div className="loading-shimmer h-4 w-24" />
          <div className="loading-shimmer h-7 w-3/4" />
          <div className="loading-shimmer h-20 w-full" />
          <div className="loading-shimmer h-2 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

export default Home;
