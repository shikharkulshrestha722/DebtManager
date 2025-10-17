import { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Plus, Target, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const SavingsGoals = () => {
  const [goals, setGoals] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingGoals, setLoadingGoals] = useState(true);

  const [formData, setFormData] = useState({
    title: "",
    targetAmount: "",
    currentAmount: "",
    deadline: "",
  });

  const API_BASE = "http://localhost:8080/api/savings";

  // ✅ Fetch savings goals from backend
  const fetchGoals = async () => {
    try {
      setLoadingGoals(true);
      const response = await axios.get(API_BASE);
      setGoals(response.data);
    } catch (error) {
      console.error("Fetch goals error:", error);
      toast.error("Failed to load savings goals");
    } finally {
      setLoadingGoals(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  // ✅ Handle add goal
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      if (!user.email) {
        toast.error("Please log in again");
        return;
      }

      const goalData = {
        title: formData.title,
        targetAmount: parseFloat(formData.targetAmount),
        currentAmount: parseFloat(formData.currentAmount) || 0,
        deadline: formData.deadline || null,
        userEmail: user.email,
      };

      const response = await axios.post(`${API_BASE}/add`, goalData);
      if (response.status === 200) {
        toast.success("Savings goal created successfully!");
        setFormData({
          title: "",
          targetAmount: "",
          currentAmount: "",
          deadline: "",
        });
        setOpen(false);
        fetchGoals();
      }
    } catch (error) {
      console.error("Add goal error:", error);
      toast.error("Failed to create savings goal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-md">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Savings Goals
        </CardTitle>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Goal
            </Button>
          </DialogTrigger>

          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Savings Goal</DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title">Goal Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Emergency Fund"
                  required
                />
              </div>

              <div>
                <Label htmlFor="target">Target Amount</Label>
                <Input
                  id="target"
                  type="number"
                  step="0.01"
                  value={formData.targetAmount}
                  onChange={(e) =>
                    setFormData({ ...formData, targetAmount: e.target.value })
                  }
                  placeholder="5000"
                  required
                />
              </div>

              <div>
                <Label htmlFor="current">Current Amount</Label>
                <Input
                  id="current"
                  type="number"
                  step="0.01"
                  value={formData.currentAmount}
                  onChange={(e) =>
                    setFormData({ ...formData, currentAmount: e.target.value })
                  }
                  placeholder="0"
                />
              </div>

              <div>
                <Label htmlFor="deadline">Deadline (Optional)</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={formData.deadline}
                  onChange={(e) =>
                    setFormData({ ...formData, deadline: e.target.value })
                  }
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Create Goal
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>

      <CardContent className="space-y-4">
        {loadingGoals ? (
          <div className="text-center text-muted-foreground py-8 flex items-center justify-center">
            <Loader2 className="h-5 w-5 mr-2 animate-spin" />
            Loading savings goals...
          </div>
        ) : goals.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No savings goals yet. Create your first one!
          </p>
        ) : (
          goals.map((goal) => {
            const progress =
              (Number(goal.currentAmount) / Number(goal.targetAmount)) * 100;
            return (
              <div key={goal.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{goal.title}</span>
                  <span className="text-sm text-muted-foreground">
                    ${Number(goal.currentAmount).toLocaleString()} / $
                    {Number(goal.targetAmount).toLocaleString()}
                  </span>
                </div>
                <Progress value={progress} className="h-2" />
                {goal.deadline && (
                  <p className="text-xs text-muted-foreground">
                    Deadline: {new Date(goal.deadline).toLocaleDateString()}
                  </p>
                )}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
};

