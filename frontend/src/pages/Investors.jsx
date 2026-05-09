import React, { useMemo, useState } from "react";

const investors = [
  {
    id: "i1",
    name: "TechNova Capital",
    type: "VC",
    badge: "Venture Capital",
    totalInvested: 5200000,
    activeDeals: 8,
    preferredSectors: ["Technology", "AI", "SaaS"],
    location: "Bangalore, India",
    joinDate: "2023-05-10",
    initials: "TC",
    tone: "blue",
  },
  {
    id: "i2",
    name: "BluePeak Ventures",
    type: "Angel",
    badge: "Angel Investor",
    totalInvested: 1850000,
    activeDeals: 12,
    preferredSectors: ["Healthcare", "EdTech", "FinTech"],
    location: "Mumbai, India",
    joinDate: "2023-01-15",
    initials: "BP",
    tone: "green",
  },
  {
    id: "i3",
    name: "Innovate Future Fund",
    type: "Institution",
    badge: "Institution",
    totalInvested: 12000000,
    activeDeals: 15,
    preferredSectors: ["CleanTech", "AI", "DeepTech"],
    location: "Delhi, India",
    joinDate: "2022-08-22",
    initials: "IF",
    tone: "orange",
  },
  {
    id: "i4",
    name: "NorthStar Angels",
    type: "Angel",
    badge: "Angel Investor",
    totalInvested: 940000,
    activeDeals: 6,
    preferredSectors: ["Consumer", "Marketplace", "Mobile"],
    location: "Pune, India",
    joinDate: "2024-02-04",
    initials: "NA",
    tone: "purple",
  },
  {
    id: "i5",
    name: "Apex Growth Partners",
    type: "VC",
    badge: "Venture Capital",
    totalInvested: 7800000,
    activeDeals: 10,
    preferredSectors: ["B2B", "Cloud", "Cybersecurity"],
    location: "Hyderabad, India",
    joinDate: "2022-11-18",
    initials: "AG",
    tone: "cyan",
  },
  {
    id: "i6",
    name: "Impact Horizon Trust",
    type: "Institution",
    badge: "Institution",
    totalInvested: 6450000,
    activeDeals: 9,
    preferredSectors: ["Climate", "Healthcare", "Education"],
    location: "Chennai, India",
    joinDate: "2023-09-30",
    initials: "IH",
    tone: "emerald",
  },
];

const filters = ["All", "Angel", "VC", "Institution"];

function Investors() {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedInvestor, setSelectedInvestor] = useState(null);

  const visibleInvestors = useMemo(() => {
    const search = query.trim().toLowerCase();

    return investors.filter((investor) => {
      const matchesFilter = activeFilter === "All" || investor.type === activeFilter;
      const matchesSearch =
        !search ||
        investor.name.toLowerCase().includes(search) ||
        investor.preferredSectors.join(" ").toLowerCase().includes(search) ||
        investor.location.toLowerCase().includes(search);

      return matchesFilter && matchesSearch;
    });
  }, [query, activeFilter]);

  return (
    <div className="page-shell py-10">
      <div className="mb-6">
        <p className="section-label mb-2">Investors</p>
        <h1 className="text-3xl font-bold tracking-tight text-white">Browse investors</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Discover active capital partners by investor type, sectors, location, and deal activity.
        </p>
      </div>

      <section className="rounded-lg border border-white/10 bg-[#071122]/90 p-5 shadow-xl shadow-black/20">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input-field pr-10"
              placeholder="Search investors..."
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

        {visibleInvestors.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibleInvestors.map((investor) => (
              <InvestorCard
                key={investor.id}
                investor={investor}
                onView={() => setSelectedInvestor(investor)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-white/10 p-10 text-center">
            <h2 className="text-lg font-semibold text-white">No investors found</h2>
            <p className="mt-2 text-sm text-slate-400">Try another search or investor type.</p>
          </div>
        )}
      </section>

      {selectedInvestor && (
        <InvestorProfileModal investor={selectedInvestor} onClose={() => setSelectedInvestor(null)} />
      )}
    </div>
  );
}

function InvestorCard({ investor, onView }) {
  return (
    <article className="flex h-full flex-col rounded-lg border border-white/10 bg-[#091528] p-5 shadow-lg shadow-black/20 transition hover:-translate-y-1 hover:border-cyan-300/40">
      <div className="mb-6 flex items-start gap-4">
        <Avatar investor={investor} />
        <div>
          <h2 className="text-lg font-bold text-white">{investor.name}</h2>
          <span className={`mt-2 inline-flex rounded-md px-2.5 py-1 text-xs font-bold ${badgeClass(investor.type)}`}>
            {investor.badge}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5 text-sm">
        <InfoBlock label="Total Invested" value={formatMoney(investor.totalInvested)} />
        <InfoBlock label="Active Deals" value={investor.activeDeals} />
        <InfoBlock className="col-span-2" label="Sectors" value={investor.preferredSectors.join(", ")} />
        <InfoBlock label="Location" value={investor.location} />
        <InfoBlock label="Joined" value={formatDate(investor.joinDate)} />
      </div>

      <button onClick={onView} className="btn-outline mt-6 w-full text-sky-300">
        View Profile
      </button>
    </article>
  );
}

function InvestorProfileModal({ investor, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur">
      <div className="w-full max-w-lg rounded-lg border border-white/10 bg-[#071122] shadow-2xl">
        <div className="border-b border-white/10 p-6">
          <div className="flex items-start gap-4">
            <Avatar investor={investor} large />
            <div>
              <p className="section-label mb-1">Investor profile</p>
              <h2 className="text-2xl font-bold text-white">{investor.name}</h2>
              <p className="mt-2 text-sm text-slate-400">{investor.location}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <ProfileMetric label="Investor Type" value={investor.badge} />
          <ProfileMetric label="Total Invested" value={formatMoney(investor.totalInvested)} />
          <ProfileMetric label="Active Deals" value={investor.activeDeals} />
          <ProfileMetric label="Joined" value={formatDate(investor.joinDate)} />
          <div className="rounded-md border border-white/10 bg-white/[0.04] p-4 sm:col-span-2">
            <p className="text-xs text-slate-400">Preferred Sectors</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {investor.preferredSectors.map((sector) => (
                <span key={sector} className="rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1 text-sm font-semibold text-cyan-300">
                  {sector}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-white/10 p-5">
          <button onClick={onClose} className="btn-primary">
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
}

function Avatar({ investor, large = false }) {
  const tones = {
    blue: "from-blue-500 to-blue-700",
    green: "from-emerald-400 to-green-700",
    orange: "from-amber-400 to-orange-600",
    purple: "from-purple-400 to-fuchsia-700",
    cyan: "from-cyan-400 to-sky-700",
    emerald: "from-teal-400 to-emerald-700",
  };

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${tones[investor.tone]} font-bold text-white ${
        large ? "h-16 w-16 text-xl" : "h-12 w-12"
      }`}
    >
      {investor.initials}
    </div>
  );
}

function InfoBlock({ label, value, className = "" }) {
  return (
    <div className={className}>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 font-semibold text-white">{value}</p>
    </div>
  );
}

function ProfileMetric({ label, value }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.04] p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-2 font-bold text-white">{value}</p>
    </div>
  );
}

function badgeClass(type) {
  const classes = {
    Angel: "bg-blue-400/15 text-blue-300",
    VC: "bg-purple-400/15 text-purple-300",
    Institution: "bg-amber-400/15 text-amber-300",
  };

  return classes[type] || classes.Angel;
}

function formatMoney(value) {
  return `$${Math.round(value).toLocaleString("en-IN")}`;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default Investors;
