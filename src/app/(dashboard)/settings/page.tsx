import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { CreditCard, ChevronRight, AlertTriangle, User, Mail } from "lucide-react";

export const metadata: Metadata = { title: "Settings | LifeOS" };

export default async function SettingsPage() {
  const session = await auth();
  const user = session?.user;

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-[#a1a1a1] text-sm mt-0.5">
          Manage your account and preferences
        </p>
      </div>

      {/* Account Info */}
      <section className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-white">Account Information</h2>

        <div className="space-y-3">
          {/* Name */}
          <div className="flex items-center gap-3 p-3 bg-dark-200 rounded-xl border border-surface-border">
            <div className="w-8 h-8 rounded-lg bg-brand-500/10 flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-brand-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#a1a1a1] font-medium uppercase tracking-wide">Name</p>
              <p className="text-white font-medium truncate">{user?.name ?? "—"}</p>
            </div>
          </div>

          {/* Email */}
          <div className="flex items-center gap-3 p-3 bg-dark-200 rounded-xl border border-surface-border">
            <div className="w-8 h-8 rounded-lg bg-brand-500/10 flex items-center justify-center flex-shrink-0">
              <Mail className="w-4 h-4 text-brand-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#a1a1a1] font-medium uppercase tracking-wide">Email</p>
              <p className="text-white font-medium truncate">{user?.email ?? "—"}</p>
            </div>
          </div>
        </div>
      </section>



      {/* Danger Zone */}
      <section className="bg-surface border border-red-900/40 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400" />
          <h2 className="text-base font-semibold text-red-400">Danger Zone</h2>
        </div>

        <p className="text-[#a1a1a1] text-sm">
          Once you delete your account, there is no going back. Please be certain.
        </p>

        <button
          id="btn-delete-account"
          type="button"
          disabled
          title="Account deletion is not yet available"
          className="px-4 py-2 rounded-xl border border-red-800/60 text-red-400 text-sm font-medium
            hover:bg-red-900/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Delete Account
        </button>

        <p className="text-[#a1a1a1]/60 text-xs">
          Account deletion is currently unavailable. Contact support if you need assistance.
        </p>
      </section>
    </div>
  );
}
