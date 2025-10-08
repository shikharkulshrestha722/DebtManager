import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Plus, CreditCard, Brain, Loader2 } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

export const DebtManagement = () => {
  const [debts, setDebts] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [aiInsights, setAiInsights] = useState<string>("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    total_amount: "",
    remaining_amount: "",
    interest_rate: "",
    minimum_payment: "",
    creditor: "",
  });

  const fetchDebts = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("debts")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setDebts(data);
    }
  };

  useEffect(() => {
    fetchDebts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("debts").insert({
      user_id: user.id,
      title: formData.title,
      total_amount: parseFloat(formData.total_amount),
      remaining_amount: parseFloat(formData.remaining_amount),
      interest_rate: parseFloat(formData.interest_rate) || null,
      minimum_payment: parseFloat(formData.minimum_payment) || null,
      creditor: formData.creditor || null,
    });

    if (error) {
      toast.error("Failed to add debt");
    } else {
      toast.success("Debt added successfully!");
      setOpen(false);
      setFormData({
        title: "",
        total_amount: "",
        remaining_amount: "",
        interest_rate: "",
        minimum_payment: "",
        creditor: "",
      });
      fetchDebts();
    }
  };

  const getAIInsights = async () => {
    if (debts.length === 0) {
      toast.error("Add some debts first to get AI insights");
      return;
    }

    setLoadingAI(true);
    try {
      const response = await fetch("http://localhost:8080/api/debt-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ debts }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Backend Error: ${errText}`);
      }

      const data = await response.json();
      if (data.insights) {
        setAiInsights(data.insights);
        toast.success("AI insights generated successfully!");
      } else {
        toast.error("No insights received from backend");
      }
    } catch (error: any) {
      console.error("AI Insights Error:", error);
      toast.error(error.message || "Failed to get AI insights");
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
                      step="0.01"
                      value={formData.total_amount}
                      onChange={(e) => setFormData({ ...formData, total_amount: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="remaining">Remaining</Label>
                    <Input
                      id="remaining"
                      type="number"
                      step="0.01"
                      value={formData.remaining_amount}
                      onChange={(e) => setFormData({ ...formData, remaining_amount: e.target.value })}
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
                      step="0.01"
                      value={formData.interest_rate}
                      onChange={(e) => setFormData({ ...formData, interest_rate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="minimum">Min Payment</Label>
                    <Input
                      id="minimum"
                      type="number"
                      step="0.01"
                      value={formData.minimum_payment}
                      onChange={(e) => setFormData({ ...formData, minimum_payment: e.target.value })}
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
                <Button type="submit" className="w-full">Add Debt</Button>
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
        {debts.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No debts tracked. Add one to get started!</p>
        ) : (
          debts.map((debt) => {
            const progress = ((Number(debt.total_amount) - Number(debt.remaining_amount)) / Number(debt.total_amount)) * 100;
            return (
              <div key={debt.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="font-medium">{debt.title}</span>
                    {debt.creditor && <span className="text-xs text-muted-foreground ml-2">({debt.creditor})</span>}
                  </div>
                  <span className="text-sm text-muted-foreground">
                    ${Number(debt.remaining_amount).toLocaleString()} remaining
                  </span>
                </div>
                <Progress value={progress} className="h-2" />
                {debt.interest_rate && (
                  <p className="text-xs text-muted-foreground">Interest: {debt.interest_rate}%</p>
                )}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
};
