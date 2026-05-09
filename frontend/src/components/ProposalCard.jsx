import React from "react";
import { Link } from "react-router-dom";

function ProposalCard({ proposal }) {
  const progressPercent = (proposal.fundedAmount / proposal.targetAmount) * 100;
  const statusColors = {
    draft: "border-white/10 bg-white/10 text-slate-300",
    pending: "border-amber-300/20 bg-amber-400/10 text-amber-300",
    approved: "border-emerald-300/20 bg-emerald-400/10 text-emerald-300",
    funded: "border-indigo-300/20 bg-indigo-400/10 text-indigo-300",
    rejected: "border-rose-300/20 bg-rose-400/10 text-rose-300",
  };

  return (
    <Link to={`/proposal/${proposal._id}`} className="group block h-full">
      <article className="card flex h-full flex-col hover:-translate-y-1 hover:border-cyan-300/40 hover:bg-slate-900 hover:shadow-2xl hover:shadow-cyan-950/20">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="section-label mb-2">{proposal.category}</p>
            <h3 className="line-clamp-2 text-lg font-semibold leading-6 text-white group-hover:text-cyan-100">
              {proposal.title}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              by {proposal.creator?.name || "Unknown founder"}
            </p>
          </div>
          <span className={`status-pill border ${statusColors[proposal.status] || statusColors.draft}`}>
            {proposal.status}
          </span>
        </div>

        <p className="mb-6 line-clamp-3 flex-1 text-sm leading-6 text-slate-400">
          {proposal.description}
        </p>

        <div className="space-y-3">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Raised</p>
              <p className="text-base font-semibold text-white">
                ${proposal.fundedAmount?.toLocaleString()} / ${proposal.targetAmount.toLocaleString()}
              </p>
            </div>
            <p className="text-sm font-semibold text-slate-300">
              {Math.round(progressPercent)}%
            </p>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all"
              style={{ width: `${Math.min(progressPercent, 100)}%` }}
            />
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-4">
            <span className="text-sm text-slate-500">
              Target ${proposal.targetAmount.toLocaleString()}
            </span>
            {proposal.aiScore ? (
              <span className="rounded-md bg-cyan-400 px-2.5 py-1 text-xs font-semibold text-slate-950">
                AI {proposal.aiScore}/100
              </span>
            ) : (
              <span className="text-xs font-medium text-slate-400">Not scored</span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}

export default ProposalCard;
