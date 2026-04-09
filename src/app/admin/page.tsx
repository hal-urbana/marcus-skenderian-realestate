"use client";

import React, { useState, useEffect, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AnalyticsStats {
  totalListings: number;
  activeListings: number;
  totalUsers: number;
  activeUsers: number;
  totalLikes: number;
  totalViews: number;
}

interface SourceCount {
  _id: string;
  count: number;
}

interface TopListing {
  _id: string;
  title: string;
  address: string;
  city: string;
  price: number;
  likes: number;
  dislikes: number;
  views: number;
  source: string;
  type: string;
}

interface UserRecord {
  _id: string;
  email: string;
  role: string;
  likedListings: string[];
  dislikedListings: string[];
  createdAt: string;
  lastActive: string;
}

interface Analytics {
  stats: AnalyticsStats;
  listingsBySource: SourceCount[];
  listingsByCity: SourceCount[];
  listingsByType: SourceCount[];
  topListings: TopListing[];
  recentUsers: UserRecord[];
}

// ─── Stat Card Component ──────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: string;
  color: string;
}) {
  return (
    <div className="bg-[#1a1a2e] rounded-xl p-5 border border-white/5 hover:border-white/10 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <span className="text-white/50 text-xs font-semibold uppercase tracking-wider">
          {label}
        </span>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="text-3xl font-black" style={{ color }}>
        {typeof value === "number" ? value.toLocaleString() : value}
      </div>
    </div>
  );
}

// ─── Bar Chart Component ──────────────────────────────────────────────────────

function BarChart({
  data,
  title,
  color,
}: {
  data: SourceCount[];
  title: string;
  color: string;
}) {
  const max = Math.max(...data.map((d) => d.count), 1);
  return (
    <div className="bg-[#1a1a2e] rounded-xl p-5 border border-white/5">
      <h3 className="text-white/70 text-sm font-semibold mb-4">{title}</h3>
      <div className="space-y-3">
        {data.map((item) => (
          <div key={item._id} className="flex items-center gap-3">
            <div className="text-white/60 text-xs w-28 truncate">{item._id}</div>
            <div className="flex-1 bg-white/5 rounded-full h-2">
              <div
                className="h-2 rounded-full transition-all duration-500"
                style={{
                  width: `${(item.count / max) * 100}%`,
                  backgroundColor: color,
                }}
              />
            </div>
            <div className="text-white/50 text-xs w-8 text-right">
              {item.count}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Login Form ───────────────────────────────────────────────────────────────

function AdminLogin({
  onLogin,
}: {
  onLogin: (token: string, user: UserRecord) => void;
}) {
  const [email, setEmail] = useState("admin@vroombrick.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Login failed");
      if (data.user.role !== "admin") {
        throw new Error("Admin access required");
      }

      localStorage.setItem("vb_admin_token", data.token);
      onLogin(data.token, data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d1a] flex items-center justify-center px-4">
      <div className="bg-[#1a1a2e] rounded-2xl p-8 w-full max-w-md border border-white/10 shadow-2xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-xl"
              style={{ backgroundColor: "#E63946" }}
            >
              V
            </div>
            <span className="text-2xl font-black text-white">VroomBrick</span>
          </div>
          <h1 className="text-white/80 text-lg font-semibold">Admin Dashboard</h1>
          <p className="text-white/40 text-sm mt-1">Sign in with admin credentials</p>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/40 rounded-lg p-3 mb-4 text-red-300 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-white/60 text-sm mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="block text-white/60 text-sm mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
              placeholder="VroomBrick2026!"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 p-3 bg-white/5 rounded-lg border border-white/10">
          <p className="text-white/40 text-xs font-mono">
            Default: admin@vroombrick.com / VroomBrick2026!
          </p>
        </div>

        <div className="mt-4 text-center">
          <a href="/" className="text-[#457B9D] hover:text-[#A8DADC] text-sm transition-colors">
            ← Back to feed
          </a>
        </div>
      </div>
    </div>
  );
}

// ─── Main Admin Dashboard ─────────────────────────────────────────────────────

export default function AdminDashboard() {
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<UserRecord | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "overview" | "users" | "listings"
  >("overview");
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const savedToken = localStorage.getItem("vb_admin_token");
    if (savedToken) {
      setToken(savedToken);
    }
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAnalytics = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/analytics", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 403) {
        localStorage.removeItem("vb_admin_token");
        setToken(null);
        return;
      }
      const data = await res.json();
      setAnalytics(data);
    } catch (err) {
      console.error("Analytics fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const fetchUsers = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"}/api/admin/users`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      setUsers(data.users || []);
    } catch (err) {
      console.error("Users fetch error:", err);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchAnalytics();
    }
  }, [token, fetchAnalytics]);

  useEffect(() => {
    if (token && activeTab === "users") {
      fetchUsers();
    }
  }, [token, activeTab, fetchUsers]);

  const handleUpdateUserRole = async (userId: string, newRole: string) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"}/api/admin/users/${userId}/role`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role: newRole }),
        }
      );
      if (!res.ok) throw new Error("Failed to update role");
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
      );
      showToast(`User role updated to ${newRole}`);
    } catch (err) {
      console.error(err);
      showToast("Failed to update user role");
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"}/api/admin/users/${userId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("Failed to delete user");
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      showToast("User deleted");
      fetchAnalytics();
    } catch (err) {
      console.error(err);
      showToast("Failed to delete user");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("vb_admin_token");
    setToken(null);
    setAdminUser(null);
    setAnalytics(null);
  };

  if (!token) {
    return (
      <AdminLogin
        onLogin={(t, u) => {
          setToken(t);
          setAdminUser(u as unknown as UserRecord);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0d1a] text-white">
      {/* Header */}
      <header className="bg-[#1a1a2e] border-b border-white/5 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black"
            style={{ backgroundColor: "#E63946" }}
          >
            V
          </div>
          <div>
            <span className="font-black text-white text-lg">VroomBrick</span>
            <span className="text-white/40 text-sm ml-2">Admin</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={fetchAnalytics}
            className="text-white/50 hover:text-white text-sm transition-colors"
          >
            ↻ Refresh
          </button>
          <a href="/" className="text-[#457B9D] hover:text-[#A8DADC] text-sm transition-colors">
            View Site
          </a>
          {adminUser && (
            <span className="text-white/40 text-xs bg-white/5 px-2 py-1 rounded-full border border-white/10">
              {adminUser.email}
            </span>
          )}
          <button
            onClick={handleLogout}
            className="text-white/40 hover:text-white/70 text-sm transition-colors"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Navigation tabs */}
      <div className="bg-[#1a1a2e]/80 border-b border-white/5 px-6">
        <div className="flex gap-1">
          {(["overview", "users", "listings"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-sm font-medium capitalize transition-colors border-b-2 ${
                activeTab === tab
                  ? "border-[#E63946] text-white"
                  : "border-transparent text-white/40 hover:text-white/70"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 max-w-7xl mx-auto admin-scroll" style={{ height: "calc(100vh - 113px)", overflowY: "auto" }}>
        {loading && !analytics ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-10 h-10 border-4 border-[#E63946]/30 border-t-[#E63946] rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* ── Overview Tab ── */}
            {activeTab === "overview" && analytics && (
              <div className="space-y-6">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  <StatCard
                    label="Total Listings"
                    value={analytics.stats.totalListings}
                    icon="🏠"
                    color="#E63946"
                  />
                  <StatCard
                    label="Active"
                    value={analytics.stats.activeListings}
                    icon="✅"
                    color="#4ade80"
                  />
                  <StatCard
                    label="Total Users"
                    value={analytics.stats.totalUsers}
                    icon="👥"
                    color="#457B9D"
                  />
                  <StatCard
                    label="Active (7d)"
                    value={analytics.stats.activeUsers}
                    icon="🔥"
                    color="#f97316"
                  />
                  <StatCard
                    label="Total Likes"
                    value={analytics.stats.totalLikes}
                    icon="❤️"
                    color="#E63946"
                  />
                  <StatCard
                    label="Total Views"
                    value={analytics.stats.totalViews}
                    icon="👁"
                    color="#A8DADC"
                  />
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <BarChart
                    data={analytics.listingsBySource}
                    title="Listings by Source"
                    color="#E63946"
                  />
                  <BarChart
                    data={analytics.listingsByCity}
                    title="Listings by City"
                    color="#457B9D"
                  />
                  <BarChart
                    data={analytics.listingsByType.map((d) => ({
                      ...d,
                      _id: d._id === "sale" ? "For Sale" : "For Rent",
                    }))}
                    title="Sale vs. Rent"
                    color="#4ade80"
                  />
                </div>

                {/* Top Listings Table */}
                <div className="bg-[#1a1a2e] rounded-xl border border-white/5 overflow-hidden">
                  <div className="px-5 py-4 border-b border-white/5">
                    <h3 className="text-white font-semibold">
                      Top Listings by Engagement
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Property</th>
                          <th>City</th>
                          <th>Price</th>
                          <th>Source</th>
                          <th>Type</th>
                          <th>❤ Likes</th>
                          <th>👁 Views</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analytics.topListings.map((listing) => (
                          <tr key={listing._id}>
                            <td>
                              <div className="font-medium text-white/90 text-sm truncate max-w-xs">
                                {listing.address}
                              </div>
                            </td>
                            <td className="text-white/60">{listing.city}</td>
                            <td className="text-[#E63946] font-semibold">
                              ${listing.price.toLocaleString()}
                              {listing.type === "rent" ? "/mo" : ""}
                            </td>
                            <td>
                              <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full">
                                {listing.source}
                              </span>
                            </td>
                            <td>
                              <span
                                className={`text-xs px-2 py-0.5 rounded-full ${
                                  listing.type === "sale"
                                    ? "bg-[#E63946]/20 text-[#E63946]"
                                    : "bg-[#457B9D]/20 text-[#A8DADC]"
                                }`}
                              >
                                {listing.type}
                              </span>
                            </td>
                            <td className="text-green-400 font-semibold">
                              {listing.likes}
                            </td>
                            <td className="text-white/50">
                              {listing.views.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Recent User Activity */}
                <div className="bg-[#1a1a2e] rounded-xl border border-white/5 overflow-hidden">
                  <div className="px-5 py-4 border-b border-white/5">
                    <h3 className="text-white font-semibold">
                      Recent User Activity
                    </h3>
                  </div>
                  <div className="divide-y divide-white/5">
                    {analytics.recentUsers.slice(0, 8).map((user) => (
                      <div
                        key={user._id}
                        className="px-5 py-3 flex items-center justify-between hover:bg-white/3 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#1D3557] flex items-center justify-center text-sm font-bold text-[#A8DADC]">
                            {user.email[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="text-white/80 text-sm font-medium">
                              {user.email}
                            </div>
                            <div className="text-white/30 text-xs">
                              Joined{" "}
                              {new Date(user.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-white/40 text-xs">
                            ❤ {user.likedListings?.length || 0}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              user.role === "admin"
                                ? "bg-[#E63946]/20 text-[#E63946]"
                                : "bg-white/10 text-white/50"
                            }`}
                          >
                            {user.role}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Users Tab ── */}
            {activeTab === "users" && (
              <div className="bg-[#1a1a2e] rounded-xl border border-white/5 overflow-hidden">
                <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
                  <h3 className="text-white font-semibold">
                    User Management ({users.length} users)
                  </h3>
                  <button
                    onClick={fetchUsers}
                    className="text-white/40 hover:text-white text-sm transition-colors"
                  >
                    ↻ Refresh
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Likes</th>
                        <th>Joined</th>
                        <th>Last Active</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user._id}>
                          <td>
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-[#1D3557] flex items-center justify-center text-xs font-bold text-[#A8DADC]">
                                {user.email[0].toUpperCase()}
                              </div>
                              <span className="text-white/80">{user.email}</span>
                            </div>
                          </td>
                          <td>
                            <select
                              value={user.role}
                              onChange={(e) =>
                                handleUpdateUserRole(user._id, e.target.value)
                              }
                              className="bg-white/5 border border-white/10 rounded px-2 py-1 text-xs text-white cursor-pointer"
                            >
                              <option value="user">user</option>
                              <option value="admin">admin</option>
                            </select>
                          </td>
                          <td className="text-green-400">
                            {user.likedListings?.length || 0}
                          </td>
                          <td className="text-white/40 text-xs">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
                          <td className="text-white/40 text-xs">
                            {user.lastActive
                              ? new Date(user.lastActive).toLocaleDateString()
                              : "Never"}
                          </td>
                          <td>
                            <button
                              onClick={() => handleDeleteUser(user._id)}
                              className="text-red-400 hover:text-red-300 text-xs transition-colors"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── Listings Tab ── */}
            {activeTab === "listings" && analytics && (
              <div className="bg-[#1a1a2e] rounded-xl border border-white/5 overflow-hidden">
                <div className="px-5 py-4 border-b border-white/5">
                  <h3 className="text-white font-semibold">
                    All Listings ({analytics.stats.totalListings} total)
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Address</th>
                        <th>City</th>
                        <th>Price</th>
                        <th>Type</th>
                        <th>Source</th>
                        <th>Likes</th>
                        <th>Views</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.topListings.map((listing, idx) => (
                        <tr key={listing._id}>
                          <td className="text-white/30 text-xs">{idx + 1}</td>
                          <td>
                            <div className="text-white/80 text-sm font-medium max-w-xs truncate">
                              {listing.address}
                            </div>
                          </td>
                          <td className="text-white/60 text-sm">{listing.city}</td>
                          <td className="text-[#E63946] font-semibold text-sm">
                            ${listing.price.toLocaleString()}
                            {listing.type === "rent" ? "/mo" : ""}
                          </td>
                          <td>
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full ${
                                listing.type === "sale"
                                  ? "bg-[#E63946]/20 text-[#E63946]"
                                  : "bg-[#457B9D]/20 text-[#A8DADC]"
                              }`}
                            >
                              {listing.type === "sale" ? "For Sale" : "For Rent"}
                            </span>
                          </td>
                          <td>
                            <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full text-white/60">
                              {listing.source}
                            </span>
                          </td>
                          <td className="text-green-400 font-semibold">
                            {listing.likes}
                          </td>
                          <td className="text-white/40">
                            {listing.views.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-5 py-3 border-t border-white/5">
                  <p className="text-white/30 text-xs">
                    Showing top 10 by engagement. Use the harvester to seed all{" "}
                    {analytics.stats.totalListings} listings.
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1D3557] text-white px-5 py-3 rounded-full text-sm font-medium shadow-xl border border-white/10 toast">
          {toast}
        </div>
      )}
    </div>
  );
}
