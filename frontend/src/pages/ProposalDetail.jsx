import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { proposalAPI, fundingAPI, aiAPI } from "../utils/api";

function ProposalDetail() {
  const { id } = useParams();
  const [proposal, setProposal] = useState(null);
  const [fundings, setFundings] = useState([]);
  const [aiInsights, setAiInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fundingLoading, setFundingLoading] = useState(false);
  const [fundAmount, setFundAmount] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchProposal();
    fetchFundings();
  }, [id]);

  const fetchProposal = async () => {
    try {
      const response = await proposalAPI.getById(id);
      setProposal(response.data.proposal);

      try {
        const aiResponse = await aiAPI.getInsights(id);
        setAiInsights(aiResponse.data.data);
      } catch {
        // AI insights are optional for the detail page.
      }
    } catch (err) {
      setError("Failed to load proposal");
    } finally {
      setLoading(false);
    }
  };

  const fetchFundings = async () => {
    try {
      const response = await fundingAPI.getProposalFundings(id);
      setFundings(response.data.fundings || []);
    } catch (err) {
      console.error("Failed to load fundings");
    }
  };

  const handleFund = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setFundingLoading(true);

    try {
      await fundingAPI.fund({
        proposalId: id,
        amount: parseInt(fundAmount),
      });

      setFundAmount("");
      setSuccess("Funding successful.");
      fetchProposal();
      fetchFundings();
    } catch (err) {
      setError(err.response?.data?.message || "Funding failed");
    } finally {
      setFundingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-shell py-10">
        <div className="mb-8 space-y-4">
          <div className="loading-shimmer h-8 w-40" />
          <div className="loading-shimmer h-12 w-3/4" />
        </div>
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <div className="card h-52" />
            <div className="card h-40" />
          </div>
          <div className="card h-72" />
        </div>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="page-shell flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <div className="glass-panel p-8 text-center text-rose-300">{error || "Proposal not found"}</div>
      </div>
    );
  }

  const progressPercent = (proposal.fundedAmount / proposal.targetAmount) * 100;
  const remainingAmount = proposal.targetAmount - proposal.fundedAmount;

  return (
    <div className="page-shell py-10">
      <div className="glass-panel mb-8 p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div className="max-w-3xl">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="status-pill border border-white/10 bg-white/10 text-slate-300">{proposal.status}</span>
              <span className="status-pill border border-cyan-300/20 bg-cyan-400/10 text-cyan-300">{proposal.category}</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {proposal.title}
            </h1>
            <p className="mt-3 text-sm text-slate-400">
              by <span className="font-semibold text-slate-200">{proposal.creator?.name}</span>
              {proposal.creator?.company ? (
                <> at <span className="font-semibold text-slate-200">{proposal.creator.company}</span></>
              ) : null}
            </p>
          </div>

          {proposal.aiScore && (
            <div className="rounded-lg border border-cyan-300/20 bg-cyan-400/10 p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-cyan-300">AI score</p>
              <p className="mt-2 text-3xl font-bold text-white">{proposal.aiScore}</p>
              <p className="text-xs text-slate-400">out of 100</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
        <main className="space-y-8">
          <section className="card">
            <h2 className="text-xl font-semibold text-white">Overview</h2>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-300">
              {proposal.description}
            </p>
          </section>

          <section className="card">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-white">Funding progress</h2>
              <span className="text-sm font-semibold text-slate-300">{Math.round(progressPercent)}%</span>
            </div>
            <div className="mb-3 flex flex-wrap justify-between gap-3 text-sm">
              <span className="font-semibold text-white">
                ${proposal.fundedAmount?.toLocaleString()} raised
              </span>
              <span className="text-slate-400">
                ${proposal.targetAmount.toLocaleString()} target
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all"
                style={{ width: `${Math.min(progressPercent, 100)}%` }}
              />
            </div>
            <p className="mt-3 text-sm text-slate-400">
              {fundings.length} {fundings.length === 1 ? "investor" : "investors"} have supported this proposal.
            </p>
          </section>

          {aiInsights && (
            <section className="rounded-lg border border-cyan-300/20 bg-cyan-400/10 p-6 shadow-xl shadow-black/20">
              <div className="mb-5">
                <p className="section-label mb-2">AI investment analysis</p>
                <h2 className="text-xl font-semibold text-white">{aiInsights.verdict}</h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <InsightBlock label="ROI potential" value={aiInsights.roiAssessment} />
                <InsightBlock label="Ideal investor" value={aiInsights.idealInvestorProfile} />
                <div className="md:col-span-2">
                  <p className="mb-2 text-sm font-semibold text-slate-200">Risk factors</p>
                  <ul className="space-y-2">
                    {aiInsights.riskFactors?.map((risk, idx) => (
                      <li key={idx} className="rounded-md border border-white/10 bg-slate-950/50 px-3 py-2 text-sm text-slate-300">
                        {risk}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          <section className="card">
            <h2 className="text-xl font-semibold text-white">Recent supporters</h2>
            {fundings.length > 0 ? (
              <div className="mt-4 divide-y divide-white/10">
                {fundings.slice(0, 5).map((funding) => (
                  <div key={funding._id} className="flex items-center justify-between gap-4 py-4">
                    <div>
                      <p className="font-semibold text-white">{funding.funder?.name}</p>
                      {funding.message && (
                        <p className="mt-1 text-sm italic text-slate-400">"{funding.message}"</p>
                      )}
                    </div>
                    <p className="font-bold text-emerald-300">${funding.amount?.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-400">No fundings yet. Be the first to support this proposal.</p>
            )}
          </section>
        </main>

        <aside className="space-y-6">
          <div className="card sticky top-24">
            <h3 className="text-xl font-semibold text-white">Fund this project</h3>
            <p className="mt-2 text-sm text-slate-400">
              Remaining allocation: ${Math.max(remainingAmount, 0).toLocaleString()}
            </p>

            {success && (
              <div className="mt-4 rounded-md border border-emerald-300/20 bg-emerald-400/10 p-3 text-sm text-emerald-300">
                {success}
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-md border border-rose-300/20 bg-rose-400/10 p-3 text-sm text-rose-300">
                {error}
              </div>
            )}

            {progressPercent >= 100 ? (
              <div className="mt-5 rounded-md border border-emerald-300/20 bg-emerald-400/10 p-4 text-center text-sm font-semibold text-emerald-300">
                Fully funded
              </div>
            ) : (
              <form onSubmit={handleFund} className="mt-5 space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-200">
                    Amount to fund
                  </label>
                  <input
                    type="number"
                    value={fundAmount}
                    onChange={(e) => setFundAmount(e.target.value)}
                    className="input-field"
                    placeholder="Enter amount"
                    min="100"
                    max={remainingAmount}
                    required
                  />
                </div>

                <button type="submit" disabled={fundingLoading} className="btn-secondary w-full">
                  {fundingLoading ? "Processing..." : "Fund Now"}
                </button>
              </form>
            )}

            <div className="mt-6 space-y-4 border-t border-white/10 pt-6">
              <SidebarStat label="Target amount" value={`$${proposal.targetAmount.toLocaleString()}`} />
              <SidebarStat label="Budget" value={`$${proposal.budget.toLocaleString()}`} />
              <SidebarStat label="Category" value={proposal.category} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function InsightBlock({ label, value }) {
  return (
    <div className="rounded-md border border-white/10 bg-slate-950/50 p-4">
      <p className="text-sm font-semibold text-slate-200">{label}</p>
      <p className="mt-2 text-sm leading-6 text-slate-400">{value}</p>
    </div>
  );
}

function SidebarStat({ label, value }) {
  return (
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 font-semibold capitalize text-white">{value}</p>
    </div>
  );
}

export default ProposalDetail;
