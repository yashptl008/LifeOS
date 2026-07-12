import type { Metadata } from "next";
import { getIdentityCards } from "@/actions/identity.actions";
import { IdentityPageClient } from "@/components/identity/IdentityPageClient";

export const metadata: Metadata = { title: "Identity | LifeOS" };

export default async function IdentityPage() {
  const cards = await getIdentityCards();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Identity</h1>
        <p className="text-text-muted text-sm mt-0.5">
          Define who you are becoming
        </p>
      </div>

      <IdentityPageClient initialCards={cards} />
    </div>
  );
}
