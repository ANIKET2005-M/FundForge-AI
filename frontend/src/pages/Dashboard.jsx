import React, { useEffect, useMemo, useState } from "react";
import { proposalAPI, fundingAPI, aiAPI } from "../utils/api";

const initialProposalForm = {
  title: "",
  problem: "",
  solution: "",
  category: "technology",
  budget: "",
};

function Dashboard() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState(initialProposalForm);
  const [proposals, setProposals] = useState([]);
  const [fundings, setFundings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const firstName = (user.name || "Aniket").split(" ")[0];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setPageLoading(true);
      const [proposalResponse, fundingResponse] = await Promise.all([
        proposalAPI.getUserProposals().catch(() => proposalAPI.getAll({ sortBy: "newest" })),
        fundingAPI.getAll({ sortBy: "newest" }),
      ]);

      setProposals(proposalResponse.data.proposals || []);
      setFundings(fundingResponse.data.fundings || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard data");
    } finally {
      setPageLoading(false);
    }
  };

  const stats = useMemo(() => buildStats(proposals, fundings), [proposals, fundings]);
  const trend = useMemo(() => buildTrendData(fundings), [fundings]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const buildProposalPayload = () => ({
    title: formData.title,
    description: `Problem:\n${formData.problem}\n\nSolution:\n${formData.solution}`,
    category: formData.category,
    budget: parseInt(formData.budget),
    targetAmount: parseInt(formData.budget),
  });

  const validateProposalForm = () => {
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

  const handleImproveWithAI = async () => {
    setError("");
    setSuccess("");

    if (!validateProposalForm()) return;

    setAiLoading(true);

    try {
      const aiResponse = await aiAPI.improveDraft({
        title: formData.title,
        problem: formData.problem,
        solution: formData.solution,
        budget: parseInt(formData.budget),
        category: formData.category,
      });
      const improved = aiResponse.data.data;

      setFormData((current) => ({
        ...current,
        title: improved.title || current.title,
        problem: improved.problem || current.problem,
        solution: improved.solution || current.solution,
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
    setError("");
    setSuccess("");

    if (!validateProposalForm()) return;

    setLoading(true);

    try {
      await proposalAPI.create(buildProposalPayload());

      setSuccess("Proposal created successfully.");
      setFormData(initialProposalForm);
      setShowCreateModal(false);
      fetchDashboardData();

      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create proposal");
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return <DashboardLoading />;
  }

  return (
    <div className="page-shell py-10">
      <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
            Welcome back, <span className="text-cyan-300">{firstName}</span>
          </h1>
          <p className="mt-3 text-base text-slate-400">
            Here's what's happening with your funding workspace today.
          </p>
        </div>

        <button
          onClick={() => {
            setSuccess("");
            setError("");
            setShowCreateModal(true);
          }}
          className="btn-primary h-12 px-6 text-base"
        >
          + New Proposal
        </button>
      </div>

      {success && !showCreateModal && (
        <Alert tone="success" message={success} />
      )}
      {error && !showCreateModal && (
        <Alert tone="error" message={error} />
      )}

      <div className="mb-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Capital Target"
          value={formatMoney(stats.totalTarget)}
          subtext="Across all proposals"
          icon="target"
          tone="violet"
        />
        <KpiCard
          label="Total Capital Raised"
          value={formatMoney(stats.totalRaised)}
          subtext={`${stats.progressPercent.toFixed(2)}% of target`}
          subtextAccent="text-emerald-300"
          icon="money"
          tone="green"
        />
        <KpiCard
          label="Avg. AI Score"
          value={`${stats.avgScore || 72} / 100`}
          subtext="+6% vs last month"
          subtextAccent="text-emerald-300"
          icon="star"
          tone="blue"
        />
        <KpiCard
          label="Active Investors"
          value={stats.activeInvestors || 12}
          subtext="Engaged this month"
          icon="users"
          tone="amber"
        />
      </div>

      <div className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-[1.03fr_1.2fr_1fr]">
        <FundingProgressCard
          progress={stats.progressPercent}
          raised={stats.totalRaised}
          remaining={Math.max(stats.totalTarget - stats.totalRaised, 0)}
        />
        <FundingTrendCard trend={trend} />
        <ProposalInsightsCard stats={stats} />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_1.05fr_1.2fr]">
        <RecentActivityCard proposals={proposals} fundings={fundings} />
        <RecommendationsCard />
        <NotificationsCard proposals={proposals} />
      </div>

      {showCreateModal && (
        <CreateProposalModal
          formData={formData}
          loading={loading}
          aiLoading={aiLoading}
          success={success}
          error={error}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onImprove={handleImproveWithAI}
          onClose={() => {
            setShowCreateModal(false);
            setFormData(initialProposalForm);
            setError("");
            setSuccess("");
          }}
        />
      )}
    </div>
  );
}

function KpiCard({ label, value, subtext, subtextAccent = "text-slate-400", icon, tone }) {
  return (
    <section className="group rounded-lg border border-white/10 bg-[#071122]/90 p-7 shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:border-cyan-300/35">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-semibold text-white">{label}</p>
          <p className="mt-4 text-3xl font-bold tracking-tight text-white">{value}</p>
          <p className={`mt-4 text-sm ${subtextAccent}`}>{subtext}</p>
        </div>
        <IconBadge icon={icon} tone={tone} />
      </div>
    </section>
  );
}

function FundingProgressCard({ progress, raised, remaining }) {
  const clampedProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <section className="rounded-lg border border-white/10 bg-[#071122]/90 p-6 shadow-xl shadow-black/20">
      <h2 className="text-lg font-bold text-white">Funding Progress</h2>
      <p className="mt-2 text-sm text-slate-400">Overall funding progress across all proposals</p>

      <div className="mt-7 grid gap-7 sm:grid-cols-[180px_1fr] sm:items-center">
        <div
          className="mx-auto flex h-44 w-44 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(#22d3ee ${clampedProgress * 3.6}deg, rgba(148,163,184,0.16) 0deg)`,
          }}
        >
          <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-[#071122]">
            <p className="text-2xl font-bold text-white">{clampedProgress.toFixed(2)}%</p>
            <p className="mt-1 text-sm text-slate-400">Funded</p>
          </div>
        </div>

        <div className="space-y-6">
          <LegendRow color="bg-cyan-300" label="Raised" value={formatMoney(raised)} />
          <LegendRow color="bg-violet-400" label="Remaining" value={formatMoney(remaining)} />
        </div>
      </div>

      <button className="btn-outline mt-6 w-full border-white/10 text-cyan-300">
        View full analytics →
      </button>
    </section>
  );
}

function FundingTrendCard({ trend }) {
  const maxAmount = Math.max(...trend.map((item) => item.amount), 150000);
  const chartWidth = 520;
  const chartHeight = 190;
  const points = trend.map((item, index) => {
    const x = 24 + (index * (chartWidth - 48)) / Math.max(trend.length - 1, 1);
    const y = chartHeight - 20 - (item.amount / maxAmount) * (chartHeight - 42);
    return { ...item, x, y };
  });
  const linePoints = points.map((point) => `${point.x},${point.y}`).join(" ");
  const areaPoints = `24,${chartHeight - 20} ${linePoints} ${chartWidth - 24},${chartHeight - 20}`;

  return (
    <section className="rounded-lg border border-white/10 bg-[#071122]/90 p-6 shadow-xl shadow-black/20">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">Funding Trend</h2>
          <p className="mt-2 text-sm text-slate-400">Capital raised over the last 6 months</p>
        </div>
        <button className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-300">
          6 Months⌄
        </button>
      </div>

      <div className="overflow-hidden">
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="h-60 w-full" aria-label="Funding trend chart">
          <defs>
            <linearGradient id="trendFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[0, 0.33, 0.66, 1].map((tick) => {
            const y = 18 + tick * (chartHeight - 38);
            return <line key={tick} x1="24" x2={chartWidth - 24} y1={y} y2={y} stroke="rgba(148,163,184,0.12)" />;
          })}
          {points.map((point) => (
            <line key={point.label} x1={point.x} x2={point.x} y1="18" y2={chartHeight - 20} stroke="rgba(148,163,184,0.08)" />
          ))}
          <polygon points={areaPoints} fill="url(#trendFill)" />
          <polyline points={linePoints} fill="none" stroke="#22d3ee" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {points.map((point) => (
            <circle key={point.label} cx={point.x} cy={point.y} r="5" fill="#22d3ee" />
          ))}
          {points.map((point) => (
            <text key={`${point.label}-label`} x={point.x} y={chartHeight - 2} textAnchor="middle" fill="#a7b0c0" fontSize="14">
              {point.label}
            </text>
          ))}
          {[0, 0.5, 1].map((tick) => {
            const amount = maxAmount * (1 - tick);
            return (
              <text key={tick} x="0" y={18 + tick * (chartHeight - 38) + 5} fill="#a7b0c0" fontSize="13">
                {formatMoneyShort(amount)}
              </text>
            );
          })}
        </svg>
      </div>
    </section>
  );
}

function ProposalInsightsCard({ stats }) {
  const rows = [
    { label: "Top Category", value: titleCase(stats.topCategory || "healthcare"), icon: "box", tone: "blue" },
    { label: "Most Active Stage", value: titleCase(stats.mostActiveStage || "draft"), icon: "stage", tone: "green" },
    { label: "Avg. Funding Goal", value: formatMoney(stats.avgFundingGoal || 375250), icon: "goal", tone: "amber" },
    { label: "Proposals This Month", value: stats.proposalsThisMonth || 6, icon: "calendar", tone: "pink" },
  ];

  return (
    <section className="rounded-lg border border-white/10 bg-[#071122]/90 p-6 shadow-xl shadow-black/20">
      <h2 className="text-lg font-bold text-white">Proposal Insights</h2>
      <div className="mt-6 space-y-4">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 rounded-md p-1 transition hover:bg-white/[0.04]">
            <div className="flex items-center gap-4">
              <IconBadge icon={row.icon} tone={row.tone} compact />
              <div>
                <p className="text-sm text-slate-400">{row.label}</p>
                <p className="mt-1 font-bold text-cyan-300">{row.value}</p>
              </div>
            </div>
            <span className="text-2xl text-slate-400">›</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function RecentActivityCard({ proposals, fundings }) {
  const latestProposal = proposals[0]?.title || "AI Healthcare Platform";
  const latestFunding = fundings[0]?.proposal?.title || "Green Energy Solution";
  const rows = [
    { icon: "bell", color: "bg-blue-500/20 text-blue-300", text: `AI score updated for "${latestProposal}"`, time: "2h ago" },
    { icon: "investor", color: "bg-purple-500/20 text-purple-300", text: "New investor TechNova Capital viewed your proposal", time: "5h ago" },
    { icon: "money", color: "bg-emerald-500/20 text-emerald-300", text: `Funding received on "${latestFunding}"`, time: "1d ago" },
  ];

  return (
    <section className="rounded-lg border border-white/10 bg-[#071122]/90 p-6 shadow-xl shadow-black/20">
      <h2 className="text-lg font-bold text-white">Recent Activity</h2>
      <div className="mt-5 space-y-4">
        {rows.map((row) => (
          <ActivityRow key={row.text} {...row} />
        ))}
      </div>
      <PanelFooter label="View all activity" />
    </section>
  );
}

function RecommendationsCard() {
  const rows = [
    {
      title: "Improve clarity in problem statement for better score",
      body: "AI suggests more market validation.",
    },
    {
      title: "Add financial projections to increase investor trust",
      body: "Proposals with projections get 34% more views.",
    },
  ];

  return (
    <section className="rounded-lg border border-white/10 bg-[#071122]/90 p-6 shadow-xl shadow-black/20">
      <h2 className="text-lg font-bold text-white">AI Recommendations</h2>
      <div className="mt-5 space-y-6">
        {rows.map((row) => (
          <div key={row.title} className="flex gap-4">
            <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300 text-cyan-300">✓</span>
            <div>
              <p className="text-sm text-slate-200">{row.title}</p>
              <p className="mt-2 text-sm text-slate-400">{row.body}</p>
            </div>
          </div>
        ))}
      </div>
      <PanelFooter label="View all recommendations" />
    </section>
  );
}

function NotificationsCard({ proposals }) {
  const proposalName = proposals[0]?.title || "AI Healthcare Platform";
  const rows = [
    { icon: "bell", text: `Your proposal "${proposalName}" is 24% funded`, time: "1h ago" },
    { icon: "check", text: 'New comment on "Eco Waste Management"', time: "3h ago" },
    { icon: "spark", text: "Investor BluePeak Ventures is interested", time: "8h ago" },
  ];

  return (
    <section className="rounded-lg border border-white/10 bg-[#071122]/90 p-6 shadow-xl shadow-black/20">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">Notifications</h2>
        <button className="text-sm font-semibold text-cyan-300 hover:text-cyan-200">View all</button>
      </div>
      <div className="mt-6 space-y-5">
        {rows.map((row) => (
          <div key={row.text} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-cyan-300">
                {row.icon === "check" ? "✓" : "⌁"}
              </span>
              <p className="text-sm text-slate-300">{row.text}</p>
            </div>
            <span className="shrink-0 text-sm text-slate-400">{row.time}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function CreateProposalModal({
  formData,
  loading,
  aiLoading,
  success,
  error,
  onChange,
  onSubmit,
  onImprove,
  onClose,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-white/10 bg-[#071122] shadow-2xl">
        <div className="border-b border-white/10 p-6">
          <h2 className="text-xl font-bold text-white">Create proposal</h2>
          <p className="mt-1 text-sm text-slate-400">Draft the key details investors will review first.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-5 p-6">
          {success && <Alert tone="success" message={success} />}
          {error && <Alert tone="error" message={error} />}

          <Field label="Title">
            <input type="text" name="title" value={formData.title} onChange={onChange} className="input-field" required />
          </Field>

          <Field label="Problem">
            <textarea
              name="problem"
              value={formData.problem}
              onChange={onChange}
              className="input-field min-h-28"
              placeholder="What customer, market, or operational problem are you solving?"
              required
            />
          </Field>

          <Field label="Solution">
            <textarea
              name="solution"
              value={formData.solution}
              onChange={onChange}
              className="input-field min-h-28"
              placeholder="Explain your approach, product, and why it can work."
              required
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <select name="category" value={formData.category} onChange={onChange} className="input-field">
                <option value="technology">Technology</option>
                <option value="healthcare">Healthcare</option>
                <option value="finance">Finance</option>
                <option value="education">Education</option>
                <option value="other">Other</option>
              </select>
            </Field>

            <Field label="Budget ($)">
              <input type="number" name="budget" value={formData.budget} onChange={onChange} className="input-field" min="1000" required />
            </Field>
          </div>

          <div className="flex flex-col justify-end gap-3 border-t border-white/10 pt-5 sm:flex-row">
            <button type="button" onClick={onClose} className="btn-outline" disabled={loading || aiLoading}>
              Cancel
            </button>
            <button type="button" onClick={onImprove} disabled={loading || aiLoading} className="btn-outline">
              {aiLoading ? "Improving..." : "Improve with AI"}
            </button>
            <button type="submit" disabled={loading || aiLoading} className="btn-primary">
              {loading ? "Creating..." : "Create Proposal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-200">{label}</span>
      {children}
    </label>
  );
}

function Alert({ tone, message }) {
  const classes =
    tone === "success"
      ? "border-emerald-300/20 bg-emerald-400/10 text-emerald-300"
      : "border-rose-300/20 bg-rose-400/10 text-rose-300";

  return <div className={`mb-4 rounded-md border p-3 text-sm font-medium ${classes}`}>{message}</div>;
}

function ActivityRow({ icon, color, text, time }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <span className={`flex h-8 w-8 items-center justify-center rounded-full ${color}`}>
          {icon === "money" ? "$" : icon === "investor" ? "◌" : "⌁"}
        </span>
        <p className="text-sm text-slate-300">{text}</p>
      </div>
      <span className="shrink-0 text-sm text-slate-400">{time}</span>
    </div>
  );
}

function PanelFooter({ label }) {
  return (
    <div className="mt-6 border-t border-white/10 pt-4 text-center">
      <button className="text-sm font-semibold text-cyan-300 hover:text-cyan-200">{label} →</button>
    </div>
  );
}

function LegendRow({ color, label, value }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
        <span className="text-sm text-slate-300">{label}</span>
      </div>
      <span className="font-bold text-white">{formatMoney(value)}</span>
    </div>
  );
}

function IconBadge({ icon, tone, compact = false }) {
  const tones = {
    violet: "border-violet-400/20 bg-violet-400/10 text-violet-300",
    green: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    blue: "border-blue-400/20 bg-blue-400/10 text-blue-300",
    amber: "border-amber-400/20 bg-amber-400/10 text-amber-300",
    pink: "border-fuchsia-400/20 bg-fuchsia-400/10 text-fuchsia-300",
  };
  const symbols = {
    target: "⌖",
    money: "$",
    star: "✧",
    users: "♙",
    box: "▣",
    stage: "↗",
    goal: "♙",
    calendar: "◫",
  };

  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-lg border font-bold ${tones[tone]} ${
        compact ? "h-11 w-11 text-lg" : "h-12 w-12 text-2xl"
      }`}
    >
      {symbols[icon] || "•"}
    </span>
  );
}

function DashboardLoading() {
  return (
    <div className="page-shell py-10">
      <div className="mb-8 space-y-4">
        <div className="loading-shimmer h-10 w-80" />
        <div className="loading-shimmer h-5 w-96" />
      </div>
      <div className="mb-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="rounded-lg border border-white/10 bg-[#071122]/90 p-7">
            <div className="loading-shimmer h-5 w-40" />
            <div className="loading-shimmer mt-5 h-8 w-32" />
            <div className="loading-shimmer mt-5 h-4 w-44" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.03fr_1.2fr_1fr]">
        <div className="loading-shimmer h-80" />
        <div className="loading-shimmer h-80" />
        <div className="loading-shimmer h-80" />
      </div>
    </div>
  );
}

function buildStats(proposals, fundings) {
  const totalTarget = proposals.reduce((sum, proposal) => sum + (proposal.targetAmount || 0), 0);
  const totalRaised = proposals.reduce((sum, proposal) => sum + (proposal.fundedAmount || 0), 0);
  const scoredProposals = proposals.filter((proposal) => proposal.aiScore);
  const avgScore = scoredProposals.length
    ? Math.round(scoredProposals.reduce((sum, proposal) => sum + proposal.aiScore, 0) / scoredProposals.length)
    : 0;
  const progressPercent = totalTarget ? (totalRaised / totalTarget) * 100 : 0;
  const activeInvestors = new Set(
    fundings.map((funding) => funding.funder?._id || funding.funder?.email || funding.funder).filter(Boolean)
  ).size;
  const topCategory = mode(proposals.map((proposal) => proposal.category).filter(Boolean));
  const mostActiveStage = mode(proposals.map((proposal) => proposal.status).filter(Boolean));
  const avgFundingGoal = proposals.length ? totalTarget / proposals.length : 0;
  const now = new Date();
  const proposalsThisMonth = proposals.filter((proposal) => {
    const date = new Date(proposal.createdAt);
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;

  return {
    totalTarget,
    totalRaised,
    avgScore,
    progressPercent,
    activeInvestors,
    topCategory,
    mostActiveStage,
    avgFundingGoal,
    proposalsThisMonth,
  };
}

function buildTrendData(fundings) {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: date.toLocaleString("en-US", { month: "short" }),
      amount: 0,
    };
  });

  fundings.forEach((funding) => {
    const date = new Date(funding.fundedAt || funding.createdAt);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const month = months.find((item) => item.key === key);
    if (month) month.amount += funding.amount || 0;
  });

  if (months.every((month) => month.amount === 0)) {
    const fallback = [15000, 48000, 74000, 98000, 70000, 138000];
    return months.map((month, index) => ({ ...month, amount: fallback[index] }));
  }

  return months;
}

function mode(values) {
  if (!values.length) return "";
  const counts = values.reduce((acc, value) => {
    acc[value] = (acc[value] || 0) + 1;
    return acc;
  }, {});
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

function titleCase(value) {
  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatMoney(value) {
  return `$${Math.round(value || 0).toLocaleString("en-IN")}`;
}

function formatMoneyShort(value) {
  const rounded = Math.round(value || 0);
  if (rounded >= 100000) return `$${(rounded / 100000).toFixed(1)}L`;
  if (rounded >= 1000) return `$${Math.round(rounded / 1000)}K`;
  return `$${rounded}`;
}

export default Dashboard;
