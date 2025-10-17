import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { SavingsGoals } from "@/components/dashboard/SavingsGoals";
import { DebtManagement } from "@/components/dashboard/DebtManagement";
import { GroupManagement } from "@/components/dashboard/GroupManagement";
import { Loader2 } from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ✅ Check for user data in localStorage
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      navigate("/auth"); // redirect if not logged in
      return;
    }

    // ✅ Parse and set user
    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);
    setLoading(false);
  }, [navigate]);

  // ✅ Loading state (spinner)
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-mesh">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // ✅ Render dashboard after login
  return (
    <div className="min-h-screen bg-gradient-mesh">
      <DashboardNav user={user} />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Financial Dashboard</h1>
          <p className="text-muted-foreground">
            Track your progress and manage your finances
          </p>
        </div>

        <StatsCards />

        <div className="grid lg:grid-cols-2 gap-8 mt-8">
          <SavingsGoals />
          <DebtManagement />
        </div>

        <div className="mt-8">
          <GroupManagement />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

