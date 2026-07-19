import type { Metadata } from "next";
import { getAdminStats, getAdminUsers, getAdminRecentActivities } from "@/actions/admin.actions";
import AdminDashboardClient from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Dashboard | LifeOS",
};

export default async function AdminDashboardPage() {
  // Fetch initial data on server component
  const stats = await getAdminStats();
  const users = await getAdminUsers();
  const recentActivities = await getAdminRecentActivities();

  return (
    <div className="space-y-8">
      {/* Header section */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white font-display">
          Admin Dashboard
        </h1>
        <p className="text-sm text-[#a1a1a1] mt-1">
          Monitor your platform usage, users growth, activities and subscription plans.
        </p>
      </div>

      <AdminDashboardClient
        initialStats={stats}
        initialUsers={users}
        initialActivities={recentActivities}
      />
    </div>
  );
}
