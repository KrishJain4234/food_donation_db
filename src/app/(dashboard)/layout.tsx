import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";

export default async function SharedDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <DashboardLayout 
      role={session.user.role} 
      userName={session.user.name || "User"} 
      userEmail={session.user.email || ""}
    >
      {children}
    </DashboardLayout>
  );
}
