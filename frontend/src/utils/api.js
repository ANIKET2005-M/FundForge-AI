import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to requests if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getMe: () => api.get("/auth/me"),
  logout: () => api.get("/auth/logout"),
};

// Proposal endpoints
export const proposalAPI = {
  getAll: (params) => api.get("/proposals", { params }),
  getById: (id) => api.get(`/proposals/${id}`),
  create: (data) => api.post("/proposals", data),
  update: (id, data) => api.put(`/proposals/${id}`, data),
  delete: (id) => api.delete(`/proposals/${id}`),
  submit: (id) => api.put(`/proposals/${id}/submit`),
  getUserProposals: () => api.get("/proposals/user/my-proposals"),
};

// Funding endpoints
export const fundingAPI = {
  getAll: (params) => api.get("/funding", { params }),
  getById: (id) => api.get(`/funding/${id}`),
  getProposalFundings: (proposalId) => api.get(`/funding/proposal/${proposalId}`),
  getUserFundings: () => api.get("/funding/user/my-fundings"),
  fund: (data) => api.post("/funding", data),
  cancel: (id) => api.put(`/funding/${id}/cancel`),
};

// AI endpoints
export const aiAPI = {
  scoreProposal: (id) => api.post(`/ai/score-proposal/${id}?useMock=true`),
  improveProposal: (id) => api.post(`/ai/improve-proposal/${id}?useMock=true`),
  improveDraft: (data) => api.post("/ai/improve-draft?useMock=true", data),
  getInsights: (id) => api.post(`/ai/insights/${id}?useMock=true`),
  generateSummary: (id) => api.post(`/ai/summary/${id}?useMock=true`),
};

export default api;
