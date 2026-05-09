import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authAPI } from "../utils/api";

function Login({ onLogin }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await authAPI.login(formData);
      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      onLogin(token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell flex min-h-[calc(100vh-4rem)] items-center justify-center py-12">
      <div className="glass-panel grid w-full max-w-5xl overflow-hidden lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="hidden border-r border-white/10 bg-white/[0.03] p-10 lg:block">
          <p className="section-label mb-4">Secure access</p>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Return to your funding workspace.
          </h1>
          <p className="mt-4 leading-7 text-slate-400">
            Manage proposals, review investor activity, and keep AI-backed deal analysis close to the workflow.
          </p>
          <div className="mt-8 space-y-3 text-sm text-slate-300">
            {["JWT protected account sessions", "Founder and investor role support", "Proposal data synced through the API"].map((item) => (
              <div key={item} className="rounded-md border border-white/10 bg-slate-950/50 p-4 transition hover:border-cyan-300/40 hover:bg-white/[0.06]">
                {item}
              </div>
            ))}
          </div>
        </aside>

        <main className="p-6 sm:p-10">
          <div className="mb-8">
            <p className="section-label mb-2">Welcome back</p>
            <h2 className="text-2xl font-bold text-white">Log in to FundForge AI</h2>
            <p className="mt-2 text-sm text-slate-400">
              Use your account email and password to continue.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-md border border-rose-300/20 bg-rose-400/10 p-3 text-sm font-medium text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-200">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="input-field"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-200">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="input-field"
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Need an account?{" "}
            <Link to="/register" className="font-semibold text-cyan-300 hover:text-cyan-200 hover:underline">
              Create one
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
}

export default Login;
