import { useEffect, useState } from "react";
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
import { Plus, CreditCard, Brain, Loader2 } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

export const DebtManagement = () => {
  const [debts, setDebts] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [aiInsights, setAiInsights] = useState<string>("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [loadingDebts, setLoadingDebts] = useState(true);
  const [formData, setFormData] = useState({
    title: "",
    totalAmount: "",
    remainingAmount: "",
    interestRate: "",
    minimumPayment: "",
    creditor: "",
  });

  const API_BASE = "http://localhost:8080/api/debts";

  // ✅ Fetch debts from backend
  const fetchDebts = async () => {
    try {
      setLoadingDebts(true);
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      if (!user.id) {
        toast.error("User not found, please login again.");
        return;
      }

      const res = await axios.get(`${API_BASE}/${user.id}`);
      setDebts(res.data);
    } catch (error) {
      console.error("Fetch debts error:", error);
      toast.error("Failed to load debts");
    } finally {
      setLoadingDebts(false);
    }
  };

  useEffect(() => {
    fetchDebts();
  }, []);

  // ✅ Add new debt
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      if (!user.id) {
        toast.error("User not logged in. Please log in again.");
        return;
      }

      const debtData = {
        userId: user.id,
        title: formData.title,
        totalAmount: parseFloat(formData.totalAmount),
        remainingAmount: parseFloat(formData.remainingAmount),
        interestRate: parseFloat(formData.interestRate) || 0,
        minimumPayment: parseFloat(formData.minimumPayment) || 0,
        creditor: formData.creditor,
      };

      const res = await axios.post(`${API_BASE}/add`, debtData);

      if (res.status === 200) {
        toast.success("Debt added successfully!");
        setOpen(false);
        setFormData({
          title: "",
          totalAmount: "",
          remainingAmount: "",
          interestRate: "",
          minimumPayment: "",
          creditor: "",
        });
        fetchDebts();
      }
    } catch (error) {
      console.error("Add debt error:", error);
      toast.error("Failed to add debt");
    }
  };

  // ✅ Get AI insights
  const getAIInsights = async () => {
    if (debts.length === 0) {
      toast.error("Add some debts first to get AI insights");
      return;
    }

    setLoadingAI(true);
    try {
      const response = await axios.post("http://localhost:8080/api/debt-insights", { debts });
      if (response.data?.insights) {
        setAiInsights(response.data.insights);
        toast.success("AI insights generated successfully!");
      } else {
        toast.error("No insights received from backend");
      }
    } catch (error) {
      console.error("AI Insights Error:", error);
      toast.error("Failed to get AI insights");
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <Card className="shadow-md">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Debt Management
        </CardTitle>

        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={getAIInsights} disabled={loadingAI}>
            {loadingAI ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Brain className="h-4 w-4 mr-2" />
            )}
            AI Insights
          </Button>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Debt
              </Button>
            </DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Debt</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="debt-title">Debt Title</Label>
                  <Input
                    id="debt-title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Credit Card"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="total">Total Amount</Label>
                    <Input
                      id="total"
                      type="number"
                      value={formData.totalAmount}
                      onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="remaining">Remaining</Label>
                    <Input
                      id="remaining"
                      type="number"
                      value={formData.remainingAmount}
                      onChange={(e) => setFormData({ ...formData, remainingAmount: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="interest">Interest Rate (%)</Label>
                    <Input
                      id="interest"
                      type="number"
                      value={formData.interestRate}
                      onChange={(e) => setFormData({ ...formData, interestRate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="minimum">Min Payment</Label>
                    <Input
                      id="minimum"
                      type="number"
                      value={formData.minimumPayment}
                      onChange={(e) => setFormData({ ...formData, minimumPayment: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="creditor">Creditor</Label>
                  <Input
                    id="creditor"
                    value={formData.creditor}
                    onChange={(e) => setFormData({ ...formData, creditor: e.target.value })}
                    placeholder="Bank Name"
                  />
                </div>

                <Button type="submit" className="w-full">
                  Add Debt
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {aiInsights && (
          <div className="bg-accent/10 border border-accent rounded-lg p-4 mb-4">
            <p className="text-sm font-medium mb-2 flex items-center gap-2">
              <Brain className="h-4 w-4" />
              AI Recommendations
            </p>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{aiInsights}</p>
          </div>
        )}

        {loadingDebts ? (
          <div className="text-center text-muted-foreground py-8 flex items-center justify-center">
            <Loader2 className="h-5 w-5 mr-2 animate-spin" />
            Loading debts...
          </div>
        ) : debts.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No debts tracked. Add one to get started!
          </p>
        ) : (
          debts.map((debt) => {
            const progress =
              ((Number(debt.totalAmount) - Number(debt.remainingAmount)) /
                Number(debt.totalAmount)) *
              100;
            return (
              <div key={debt.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="font-medium">{debt.title}</span>
                    {debt.creditor && (
                      <span className="text-xs text-muted-foreground ml-2">
                        ({debt.creditor})
                      </span>
                    )}
                  </div>
                  <span className="text-sm text-muted-foreground">
                    ${Number(debt.remainingAmount).toLocaleString()} remaining
                  </span>
                </div>
                <Progress value={progress} className="h-2" />
                {debt.interestRate && (
                  <p className="text-xs text-muted-foreground">
                    Interest: {debt.interestRate}%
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
