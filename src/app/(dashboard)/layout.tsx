import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Sidebar from "@/components/dashboard/Sidebar";
import XPToastContainer from "@/components/dashboard/XPToast";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="flex min-h-screen bg-dark-400">
      <Sidebar
        userName={session.user.name}
        userImage={session.user.image}
        userEmail={session.user.email}
      />
      <main className="flex-1 overflow-auto pb-20 md:pb-0">
        <div className="max-w-6xl mx-auto p-4 md:p-6 lg:p-8">{children}</div>
      </main>
      <XPToastContainer />
    </div>
  );
}
