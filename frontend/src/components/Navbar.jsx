import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

function Navbar({ isAuthenticated, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const initial = (user.name || "A").charAt(0).toUpperCase();

  const handleLogout = () => {
    onLogout();
    navigate("/");
  };

  const navItems = [
    { label: "Dashboard", to: "/dashboard" },
    { label: "Proposals", to: "/proposals" },
    { label: "Investors", to: "/investors" },
    { label: "Analytics", to: "/dashboard?view=analytics" },
  ];

  return (
    <nav className="sticky top-0 z-40 border-b border-white/10 bg-[#020817]/95 backdrop-blur-xl">
      <div className="page-shell">
        <div className="flex h-20 items-center justify-between gap-6">
          <Link to="/" className="flex min-w-0 items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-cyan-400 text-sm font-black text-slate-950 shadow-lg shadow-cyan-950/30">
              FF
            </div>
            <div className="min-w-0">
              <div className="truncate text-lg font-bold text-white">FundForge AI</div>
              <div className="hidden truncate text-sm text-slate-500 sm:block">
                Proposal funding workspace
              </div>
            </div>
          </Link>

          <div className="hidden items-center gap-8 lg:flex">
            {navItems.map((item) => {
              const currentPath = location.pathname + location.search;
              const isActive =
                currentPath === item.to ||
                (item.label === "Dashboard" && location.pathname === "/dashboard" && !location.search) ||
                (item.label === "Proposals" &&
                  ((location.pathname === "/proposals" && !location.search) ||
                    location.pathname.startsWith("/proposal/"))) ||
                (item.label === "Investors" && location.pathname === "/investors");

              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`relative py-7 text-sm font-semibold transition ${
                    isActive ? "text-cyan-300" : "text-slate-300 hover:text-white"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-3 h-0.5 rounded-full bg-cyan-300" />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  className="hidden rounded-md p-2 text-slate-300 transition hover:bg-white/10 hover:text-white sm:inline-flex"
                  aria-label="Notifications"
                >
                  <BellIcon />
                </button>
                <div className="hidden h-8 w-px bg-white/10 sm:block" />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-3 text-slate-300 transition hover:text-white"
                  title="Logout"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-400 font-bold text-slate-950">
                    {initial}
                  </span>
                  <span className="hidden text-lg leading-none sm:block">v</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-300 transition hover:text-white"
                >
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function BellIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15 17H9m10-2.5c-1.2-1.1-1.7-2.4-1.7-4.4V8.8A5.3 5.3 0 0 0 12 3.5a5.3 5.3 0 0 0-5.3 5.3v1.3c0 2-.5 3.3-1.7 4.4-.5.5-.2 1.5.6 1.5h12.8c.8 0 1.1-1 .6-1.5ZM14 19a2 2 0 0 1-4 0"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default Navbar;
