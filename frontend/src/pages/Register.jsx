import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authAPI } from "../utils/api";

function Register({ onLogin }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    company: "",
    role: "entrepreneur",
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
      const response = await authAPI.register(formData);
      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      onLogin(token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell flex min-h-[calc(100vh-4rem)] items-center justify-center py-12">
      <div className="glass-panel grid w-full max-w-5xl overflow-hidden lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="hidden border-r border-white/10 bg-white/[0.03] p-10 lg:block">
          <p className="section-label mb-4">Create account</p>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Build a clearer funding pipeline from day one.
          </h1>
          <p className="mt-4 leading-7 text-slate-400">
            Choose a founder or investor profile, then start creating proposals or reviewing opportunities.
          </p>
          <div className="mt-8 rounded-md border border-white/10 bg-slate-950/50 p-5">
            <p className="text-sm font-semibold text-white">Account roles</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Entrepreneurs create proposals. Investors fund and evaluate opportunities.
            </p>
          </div>
        </aside>

        <main className="p-6 sm:p-10">
          <div className="mb-8">
            <p className="section-label mb-2">Get started</p>
            <h2 className="text-2xl font-bold text-white">Create your FundForge account</h2>
            <p className="mt-2 text-sm text-slate-400">
              Set up your profile to access the dashboard.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-md border border-rose-300/20 bg-rose-400/10 p-3 text-sm font-medium text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-200">
                Full name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="input-field"
                autoComplete="name"
                required
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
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
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="company" className="mb-2 block text-sm font-semibold text-slate-200">
                  Company or startup
                </label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="role" className="mb-2 block text-sm font-semibold text-slate-200">
                  Role
                </label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="entrepreneur">Entrepreneur</option>
                  <option value="investor">Investor</option>
                </select>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Already registered?{" "}
            <Link to="/login" className="font-semibold text-cyan-300 hover:text-cyan-200 hover:underline">
              Log in
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
}

export default Register;
