import { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Target, CreditCard, Users, Loader2 } from "lucide-react";

export const StatsCards = () => {
  const [stats, setStats] = useState({
    totalSavings: 0,
    savingsGoals: 0,
    totalDebt: 0,
    groups: 0,
  });
  const [loading, setLoading] = useState(true);

  const API_SAVINGS = "http://localhost:8080/api/savings";
  const API_DEBTS = "http://localhost:8080/api/debts";
  const API_GROUPS = "http://localhost:8080/api/groups";

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        if (!user.email) return;

        const [savingsRes, debtsRes, groupsRes] = await Promise.all([
          axios.get(API_SAVINGS),
          axios.get(API_DEBTS),
          axios.get(API_GROUPS),
        ]);

        // ✅ Compute totals
        const savings = savingsRes.data || [];
        const debts = debtsRes.data || [];
        const groups = groupsRes.data || [];

        const totalSavings = savings.reduce(
          (sum: number, g: any) => sum + Number(g.currentAmount || 0),
          0
        );
        const totalDebt = debts.reduce(
          (sum: number, d: any) => sum + Number(d.remainingAmount || 0),
          0
        );

        setStats({
          totalSavings,
          savingsGoals: savings.length,
          totalDebt,
          groups: groups.length,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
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

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <Card key={index} className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <div
              className={`h-10 w-10 rounded-lg ${card.gradient} flex items-center justify-center`}
            >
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
