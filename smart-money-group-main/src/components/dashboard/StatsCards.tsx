import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Target, CreditCard, Users } from "lucide-react";

export const StatsCards = () => {
  const [stats, setStats] = useState({
    totalSavings: 0,
    savingsGoals: 0,
    totalDebt: 0,
    groups: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [savingsData, debtsData, groupsData] = await Promise.all([
        supabase.from("savings_goals").select("current_amount").eq("user_id", user.id),
        supabase.from("debts").select("remaining_amount").eq("user_id", user.id),
        supabase.from("group_members").select("id").eq("user_id", user.id),
      ]);

      const totalSavings = savingsData.data?.reduce((sum, goal) => sum + Number(goal.current_amount), 0) || 0;
      const totalDebt = debtsData.data?.reduce((sum, debt) => sum + Number(debt.remaining_amount), 0) || 0;

      setStats({
        totalSavings,
        savingsGoals: savingsData.data?.length || 0,
        totalDebt,
        groups: groupsData.data?.length || 0,
      });
    };

    fetchStats();
  }, []);

  const cards = [
    {
      title: "Total Savings",
      value: `$${stats.totalSavings.toLocaleString()}`,
      icon: TrendingUp,
      gradient: "bg-gradient-success",
    },
    {
      title: "Savings Goals",
      value: stats.savingsGoals,
      icon: Target,
      gradient: "bg-gradient-primary",
    },
    {
      title: "Total Debt",
      value: `$${stats.totalDebt.toLocaleString()}`,
      icon: CreditCard,
      gradient: "bg-destructive",
    },
    {
      title: "Groups",
      value: stats.groups,
      icon: Users,
      gradient: "bg-secondary",
    },
  ];

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <Card key={index} className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <div className={`h-10 w-10 rounded-lg ${card.gradient} flex items-center justify-center`}>
              <card.icon className="h-5 w-5 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{card.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
