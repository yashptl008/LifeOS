"use client";

import { useState, useTransition } from "react";
import {
  Users,
  Zap,
  TrendingUp,
  Target,
  Sparkles,
  Activity,
  Search,
  User,
  Crown,
  Calendar,
  Trash2,
  X,
  CheckCircle2,
  Circle,
  Filter,
  Loader2,
  AlertTriangle,
  Award,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  toggleUserSubscription,
  deleteUserByAdmin,
  getUserDetails,
} from "@/actions/admin.actions";

interface AdminUser {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  createdAt: Date;
  plan: string;
  habitsCount: number;
  goalsCount: number;
  skillsCount: number;
  lastActive: Date;
}

interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  source: string;
  amount: number;
  reason: string | null;
  createdAt: Date;
}

interface AdminStats {
  totalUsers: number;
  totalPro: number;
  activeUsers: number;
  totalHabits: number;
  totalGoals: number;
  totalXP: number;
}

interface AdminDashboardClientProps {
  initialStats: AdminStats;
  initialUsers: AdminUser[];
  initialActivities: ActivityLog[];
}

export default function AdminDashboardClient({
  initialStats,
  initialUsers,
  initialActivities,
}: AdminDashboardClientProps) {
  const [stats, setStats] = useState<AdminStats>(initialStats);
  const [users, setUsers] = useState<AdminUser[]>(initialUsers);
  const [activities, setActivities] = useState<ActivityLog[]>(initialActivities);

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [planFilter, setPlanFilter] = useState<"all" | "free" | "pro">("all");
  const [activeTab, setActiveTab] = useState<"overview" | "users">("overview");

  // Selected user inspection
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [selectedUserDetails, setSelectedUserDetails] = useState<any | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Handle viewing user details
  const handleViewDetails = async (user: AdminUser) => {
    setSelectedUser(user);
    setSelectedUserDetails(null);
    setIsLoadingDetails(true);
    try {
      const details = await getUserDetails(user.id);
      setSelectedUserDetails(details);
    } catch (err) {
      toast.error("Failed to load user details");
      console.error(err);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  // Toggle Plan (Upgrade/Downgrade)
  const handleTogglePlan = (userId: string, currentPlan: string) => {
    const nextPlan = currentPlan === "pro" ? "free" : "pro";
    startTransition(async () => {
      try {
        await toggleUserSubscription(userId, nextPlan);
        toast.success(`User plan updated to ${nextPlan.toUpperCase()}`);

        // Update local users list
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, plan: nextPlan } : u))
        );

        // Update current inspected user if applicable
        if (selectedUserDetails && selectedUserDetails.id === userId) {
          setSelectedUserDetails((prev: any) => ({
            ...prev,
            subscription: prev.subscription
              ? { ...prev.subscription, plan: nextPlan }
              : { plan: nextPlan, status: "active" },
          }));
        }

        // Update Stats
        setStats((prev) => ({
          ...prev,
          totalPro:
            nextPlan === "pro"
              ? prev.totalPro + 1
              : Math.max(0, prev.totalPro - 1),
        }));
      } catch (err) {
        toast.error("Failed to update subscription");
      }
    });
  };

  // Delete User
  const handleDeleteUser = (userId: string) => {
    if (
      !confirm(
        "Are you absolutely sure you want to delete this user? This will permanently wipe all their habits, goals, skills, and logs. This action cannot be undone."
      )
    ) {
      return;
    }

    startTransition(async () => {
      try {
        await deleteUserByAdmin(userId);
        toast.success("User deleted successfully");

        // Close modal
        setSelectedUser(null);
        setSelectedUserDetails(null);

        // Remove from local lists
        setUsers((prev) => prev.filter((u) => u.id !== userId));
        setStats((prev) => ({
          ...prev,
          totalUsers: Math.max(0, prev.totalUsers - 1),
        }));
      } catch (err) {
        toast.error("Failed to delete user");
      }
    });
  };

  // Filter users based on query & plan filter
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlan =
      planFilter === "all" ? true : u.plan.toLowerCase() === planFilter;
    return matchesSearch && matchesPlan;
  });

  // Relative time helper
  const getRelativeTime = (dateInput: Date) => {
    const date = new Date(dateInput);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffSec < 60) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDay === 1) return "Yesterday";
    return `${diffDay} days ago`;
  };

  return (
    <div className="space-y-6">
      {/* Navigation tabs */}
      <div className="flex border-b border-surface-border">
        <button
          onClick={() => setActiveTab("overview")}
          className={cn(
            "px-5 py-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2",
            activeTab === "overview"
              ? "border-brand-500 text-brand-400"
              : "border-transparent text-[#a1a1a1] hover:text-white hover:border-[#3f3f3f]"
          )}
        >
          <TrendingUp className="w-4 h-4" />
          Overview & Log
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={cn(
            "px-5 py-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2",
            activeTab === "users"
              ? "border-brand-500 text-brand-400"
              : "border-transparent text-[#a1a1a1] hover:text-white hover:border-[#3f3f3f]"
          )}
        >
          <Users className="w-4 h-4" />
          Users Directory ({users.length})
        </button>
      </div>

      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* KPI Dashboard Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            {/* Total Users */}
            <div className="bg-surface border border-surface-border p-5 rounded-2xl flex flex-col justify-between hover:border-brand-500/30 transition-all group">
              <div className="flex justify-between items-start">
                <span className="text-xs text-[#a1a1a1] font-semibold uppercase tracking-wider">
                  Total Users
                </span>
                <Users className="w-5 h-5 text-brand-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="mt-4">
                <span className="text-2xl font-bold text-white font-display">
                  {stats.totalUsers}
                </span>
              </div>
            </div>

            {/* Premium Users */}
            <div className="bg-surface border border-surface-border p-5 rounded-2xl flex flex-col justify-between hover:border-yellow-500/30 transition-all group">
              <div className="flex justify-between items-start">
                <span className="text-xs text-[#a1a1a1] font-semibold uppercase tracking-wider">
                  Pro Members
                </span>
                <Crown className="w-5 h-5 text-yellow-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="mt-4">
                <span className="text-2xl font-bold text-white font-display">
                  {stats.totalPro}
                </span>
                <span className="text-[10px] text-[#666] ml-2">
                  ({Math.round((stats.totalPro / (stats.totalUsers || 1)) * 100)}%)
                </span>
              </div>
            </div>

            {/* Active Users */}
            <div className="bg-surface border border-surface-border p-5 rounded-2xl flex flex-col justify-between hover:border-green-500/30 transition-all group">
              <div className="flex justify-between items-start">
                <span className="text-xs text-[#a1a1a1] font-semibold uppercase tracking-wider">
                  Active (7d)
                </span>
                <Activity className="w-5 h-5 text-green-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="mt-4">
                <span className="text-2xl font-bold text-white font-display">
                  {stats.activeUsers}
                </span>
              </div>
            </div>

            {/* Total Habits */}
            <div className="bg-surface border border-surface-border p-5 rounded-2xl flex flex-col justify-between hover:border-blue-500/30 transition-all group">
              <div className="flex justify-between items-start">
                <span className="text-xs text-[#a1a1a1] font-semibold uppercase tracking-wider">
                  Total Habits
                </span>
                <CheckCircle2 className="w-5 h-5 text-blue-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="mt-4">
                <span className="text-2xl font-bold text-white font-display">
                  {stats.totalHabits}
                </span>
              </div>
            </div>

            {/* Total Goals */}
            <div className="bg-surface border border-surface-border p-5 rounded-2xl flex flex-col justify-between hover:border-purple-500/30 transition-all group">
              <div className="flex justify-between items-start">
                <span className="text-xs text-[#a1a1a1] font-semibold uppercase tracking-wider">
                  Total Goals
                </span>
                <Target className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="mt-4">
                <span className="text-2xl font-bold text-white font-display">
                  {stats.totalGoals}
                </span>
              </div>
            </div>

            {/* Total XP Earned */}
            <div className="bg-surface border border-surface-border p-5 rounded-2xl flex flex-col justify-between hover:border-pink-500/30 transition-all group">
              <div className="flex justify-between items-start">
                <span className="text-xs text-[#a1a1a1] font-semibold uppercase tracking-wider">
                  Total XP
                </span>
                <Zap className="w-5 h-5 text-pink-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="mt-4">
                <span className="text-2xl font-bold text-white font-display">
                  {stats.totalXP.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Activity Logs Section */}
          <div className="bg-surface border border-surface-border rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-brand-400" />
              Real-time User Activity Log
            </h2>

            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {activities.length === 0 ? (
                <p className="text-sm text-[#666] py-8 text-center">
                  No activity logs found. Users need to earn XP to trigger logs.
                </p>
              ) : (
                activities.map((log) => (
                  <div
                    key={log.id}
                    className="flex justify-between items-center bg-dark-400/50 border border-surface-border/50 hover:border-surface-border rounded-xl p-4 transition-all"
                  >
                    <div className="flex gap-3 items-center min-w-0">
                      <div className="w-8 h-8 rounded-full bg-brand-500/10 flex items-center justify-center text-brand-400 flex-shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm text-white">
                          <span className="font-semibold text-brand-400">
                            {log.userName}
                          </span>{" "}
                          earned{" "}
                          <span className="font-semibold text-green-400">
                            +{log.amount} XP
                          </span>{" "}
                          from{" "}
                          <span className="text-[#a1a1a1] font-mono bg-dark-200 px-1.5 py-0.5 rounded text-xs">
                            {log.source}
                          </span>
                        </p>
                        {log.reason && (
                          <p className="text-xs text-[#666] mt-1 italic truncate">
                            "{log.reason}"
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-[#666] whitespace-nowrap ml-4">
                      {getRelativeTime(log.createdAt)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "users" && (
        <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-6">
          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#666]" />
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-dark-200 border border-surface-border text-white text-sm placeholder-[#666] focus:outline-none focus:border-brand-500/50 transition-all"
              />
            </div>

            {/* Plan Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#666]" />
              <div className="flex bg-dark-200 border border-surface-border rounded-xl p-1">
                {(["all", "free", "pro"] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setPlanFilter(filter)}
                    className={cn(
                      "px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all",
                      planFilter === filter
                        ? "bg-brand-500 text-white shadow"
                        : "text-[#a1a1a1] hover:text-white"
                    )}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Directory Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-surface-border text-[#666] text-xs uppercase tracking-wider font-semibold">
                  <th className="pb-3 pl-4">User</th>
                  <th className="pb-3">Plan</th>
                  <th className="pb-3">Metrics (H / G / S)</th>
                  <th className="pb-3">Signed Up</th>
                  <th className="pb-3">Last Active</th>
                  <th className="pb-3 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border/50 text-sm">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#666]">
                      No users found matching filters.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-dark-200/20 transition-colors group"
                    >
                      {/* User Info */}
                      <td className="py-4 pl-4 flex items-center gap-3">
                        {user.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={user.image}
                            alt={user.name || user.email}
                            className="w-10 h-10 rounded-full object-cover flex-shrink-0 border border-surface-border/50"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-brand flex items-center justify-center text-white font-bold flex-shrink-0 text-sm">
                            {(user.name || user.email)[0].toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-white truncate max-w-[200px]">
                            {user.name || "No name"}
                          </p>
                          <p className="text-xs text-[#666] truncate max-w-[200px]">
                            {user.email}
                          </p>
                        </div>
                      </td>

                      {/* Plan badge */}
                      <td className="py-4">
                        <span
                          className={cn(
                            "px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize",
                            user.plan === "pro"
                              ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                              : "bg-[#2f2f2f] text-[#a1a1a1]"
                          )}
                        >
                          {user.plan}
                        </span>
                      </td>

                      {/* Stats */}
                      <td className="py-4 font-medium text-white">
                        <span className="text-blue-400">{user.habitsCount}h</span>
                        <span className="text-[#666] mx-1">/</span>
                        <span className="text-purple-400">{user.goalsCount}g</span>
                        <span className="text-[#666] mx-1">/</span>
                        <span className="text-pink-400">{user.skillsCount}s</span>
                      </td>

                      {/* Signup date */}
                      <td className="py-4 text-[#a1a1a1]">
                        {new Date(user.createdAt).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>

                      {/* Last active */}
                      <td className="py-4 text-white">
                        {getRelativeTime(user.lastActive)}
                      </td>

                      {/* Action */}
                      <td className="py-4 pr-4 text-right">
                        <button
                          onClick={() => handleViewDetails(user)}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-dark-200 border border-surface-border text-white hover:bg-brand-500 hover:border-brand-500 hover:text-white transition-all shadow-sm"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* INSPECT USER MODAL OVERLAY */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-dark-300 border border-surface-border w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in-50 zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-5 border-b border-surface-border bg-dark-200">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-brand-400" />
                <h3 className="text-lg font-bold text-white font-display">
                  User Inspector
                </h3>
              </div>
              <button
                onClick={() => {
                  setSelectedUser(null);
                  setSelectedUserDetails(null);
                }}
                className="text-[#666] hover:text-white p-1 rounded-md transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
              {/* Profile overview card */}
              <div className="flex flex-col md:flex-row gap-5 items-center justify-between bg-dark-400 p-5 rounded-2xl border border-surface-border/50">
                <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
                  {selectedUser.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={selectedUser.image}
                      alt={selectedUser.name || selectedUser.email}
                      className="w-16 h-16 rounded-full object-cover border border-brand-500/20"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gradient-brand flex items-center justify-center text-white font-bold text-2xl">
                      {(selectedUser.name || selectedUser.email)[0].toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h4 className="text-xl font-bold text-white">
                      {selectedUser.name || "No Name Configured"}
                    </h4>
                    <p className="text-sm text-[#a1a1a1] mt-0.5">
                      {selectedUser.email}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-[#666]">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Signed up {new Date(selectedUser.createdAt).toLocaleDateString()}
                      </span>
                      <span>•</span>
                      <span>Last active {getRelativeTime(selectedUser.lastActive)}</span>
                    </div>
                  </div>
                </div>

                {/* Sub & Upgrade options */}
                <div className="flex flex-col items-center md:items-end gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#666]">Current Tier:</span>
                    <span
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold uppercase",
                        selectedUser.plan === "pro"
                          ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                          : "bg-dark-200 text-[#a1a1a1] border border-surface-border"
                      )}
                    >
                      {selectedUser.plan}
                    </span>
                  </div>
                  <div className="flex gap-2 mt-1">
                    <button
                      onClick={() =>
                        handleTogglePlan(selectedUser.id, selectedUser.plan)
                      }
                      disabled={isPending}
                      className={cn(
                        "px-4 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5",
                        selectedUser.plan === "pro"
                          ? "bg-dark-200 border border-surface-border text-white hover:bg-dark-100"
                          : "bg-gradient-brand text-white hover:opacity-90"
                      )}
                    >
                      {isPending && <Loader2 className="w-3 h-3 animate-spin" />}
                      {selectedUser.plan === "pro" ? "Downgrade to Free" : "Upgrade to PRO"}
                    </button>
                    <button
                      onClick={() => handleDeleteUser(selectedUser.id)}
                      disabled={isPending}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-red-950/20 border border-red-900/30 text-red-400 hover:bg-red-900/30 transition-all flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete User
                    </button>
                  </div>
                </div>
              </div>

              {isLoadingDetails ? (
                <div className="py-20 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
                  <p className="text-sm text-[#a1a1a1]">Querying user data logs...</p>
                </div>
              ) : selectedUserDetails ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Habits checkouts */}
                  <div className="bg-dark-400 p-5 rounded-2xl border border-surface-border/40 space-y-4">
                    <h5 className="text-sm font-bold text-white flex items-center gap-2 border-b border-surface-border pb-2">
                      <CheckCircle2 className="w-4.5 h-4.5 text-blue-400" />
                      Habits ({selectedUserDetails.habits.length})
                    </h5>
                    <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                      {selectedUserDetails.habits.length === 0 ? (
                        <p className="text-xs text-[#666] italic py-2">
                          No habits created.
                        </p>
                      ) : (
                        selectedUserDetails.habits.map((h: any) => (
                          <div
                            key={h.id}
                            className="flex justify-between items-center bg-dark-300 p-2.5 rounded-xl text-xs"
                          >
                            <span className="font-semibold text-white truncate max-w-[180px]">
                              {h.name}
                            </span>
                            <div className="flex items-center gap-3">
                              <span className="text-[#a1a1a1]">
                                Streak: <strong className="text-brand-400">{h.currentStreak}d</strong>
                              </span>
                              <span
                                className={cn(
                                  "px-1.5 py-0.5 rounded text-[10px] font-bold uppercase",
                                  h.active
                                    ? "bg-green-500/10 text-green-400"
                                    : "bg-red-500/10 text-red-400"
                                )}
                              >
                                {h.active ? "Active" : "Inactive"}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Goals progress */}
                  <div className="bg-dark-400 p-5 rounded-2xl border border-surface-border/40 space-y-4">
                    <h5 className="text-sm font-bold text-white flex items-center gap-2 border-b border-surface-border pb-2">
                      <Target className="w-4.5 h-4.5 text-purple-400" />
                      Goals ({selectedUserDetails.goals.length})
                    </h5>
                    <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                      {selectedUserDetails.goals.length === 0 ? (
                        <p className="text-xs text-[#666] italic py-2">
                          No goals configured.
                        </p>
                      ) : (
                        selectedUserDetails.goals.map((g: any) => (
                          <div
                            key={g.id}
                            className="bg-dark-300 p-3 rounded-xl space-y-2"
                          >
                            <div className="flex justify-between text-xs items-center gap-2">
                              <span className="font-semibold text-white truncate max-w-[180px]">
                                {g.title}
                              </span>
                              <span
                                className={cn(
                                  "px-1.5 py-0.5 rounded text-[9px] font-bold capitalize",
                                  g.status === "ACTIVE"
                                    ? "bg-brand-500/10 text-brand-400"
                                    : g.status === "COMPLETED"
                                    ? "bg-green-500/10 text-green-400"
                                    : "bg-[#2f2f2f] text-[#666]"
                                )}
                              >
                                {g.status}
                              </span>
                            </div>
                            {/* Progress bar */}
                            <div className="space-y-1">
                              <div className="flex justify-between text-[10px] text-[#666]">
                                <span>Progress</span>
                                <span>{g.progress}%</span>
                              </div>
                              <div className="w-full bg-dark-400 rounded-full h-1.5 overflow-hidden">
                                <div
                                  className="bg-gradient-brand h-1.5 rounded-full"
                                  style={{ width: `${g.progress}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Skills levels */}
                  <div className="bg-dark-400 p-5 rounded-2xl border border-surface-border/40 space-y-4">
                    <h5 className="text-sm font-bold text-white flex items-center gap-2 border-b border-surface-border pb-2">
                      <Sparkles className="w-4.5 h-4.5 text-pink-400" />
                      Skills ({selectedUserDetails.skills.length})
                    </h5>
                    <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                      {selectedUserDetails.skills.length === 0 ? (
                        <p className="text-xs text-[#666] italic py-2">
                          No skills leveled up.
                        </p>
                      ) : (
                        selectedUserDetails.skills.map((s: any) => (
                          <div
                            key={s.id}
                            className="flex justify-between items-center bg-dark-300 p-2.5 rounded-xl text-xs"
                          >
                            <span className="font-semibold text-white">{s.name}</span>
                            <span className="px-2 py-0.5 rounded bg-brand-500/10 border border-brand-500/25 text-brand-400 font-bold">
                              Lvl {s.level}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Weekly Reviews count */}
                  <div className="bg-dark-400 p-5 rounded-2xl border border-surface-border/40 space-y-4">
                    <h5 className="text-sm font-bold text-white flex items-center gap-2 border-b border-surface-border pb-2">
                      <Award className="w-4.5 h-4.5 text-yellow-400" />
                      Weekly Reviews ({selectedUserDetails.weeklyReviews.length})
                    </h5>
                    <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                      {selectedUserDetails.weeklyReviews.length === 0 ? (
                        <p className="text-xs text-[#666] italic py-2">
                          No weekly reviews completed.
                        </p>
                      ) : (
                        selectedUserDetails.weeklyReviews.map((w: any) => (
                          <div
                            key={w.id}
                            className="bg-dark-300 p-2.5 rounded-xl text-xs space-y-1"
                          >
                            <div className="flex justify-between text-[#a1a1a1]">
                              <span>
                                Week of {new Date(w.weekStart).toLocaleDateString()}
                              </span>
                              <span className="text-yellow-400 font-bold">
                                {w.moodRating ? "Mood: " + w.moodRating + "/5" : "No Mood"}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-surface-border bg-dark-200 flex justify-end">
              <button
                onClick={() => {
                  setSelectedUser(null);
                  setSelectedUserDetails(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-surface-border text-[#a1a1a1] hover:text-white hover:bg-dark-100 transition-colors"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
