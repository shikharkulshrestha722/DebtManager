import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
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
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        navigate("/auth");
        return;
      }
      setUser(session.user);
      setLoading(false);
    };

    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session?.user) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-mesh">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-mesh">
      <DashboardNav user={user} />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Financial Dashboard</h1>
          <p className="text-muted-foreground">Track your progress and manage your finances</p>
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
