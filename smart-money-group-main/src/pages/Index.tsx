import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, Users, Target, Brain } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const Index = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleGetStarted = () => {
    if (user) {
      navigate("/dashboard");
    } else {
      navigate("/auth");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-mesh">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-xl bg-gradient-primary flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">FinanceFlow</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Button onClick={() => navigate("/dashboard")} variant="default">
                Dashboard
              </Button>
            ) : (
              <>
                <Button onClick={() => navigate("/auth")} variant="ghost">
                  Sign In
                </Button>
                <Button onClick={handleGetStarted} variant="default">
                  Get Started
                </Button>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="mx-auto max-w-4xl">
          <h1 className="mb-6 text-5xl md:text-7xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Master Your Financial Future
          </h1>
          <p className="mb-8 text-xl text-muted-foreground max-w-2xl mx-auto">
            Smart financial management powered by AI. Track savings, eliminate debt, and achieve your goals with intelligent insights and collaborative tools.
          </p>
          <Button onClick={handleGetStarted} size="lg" className="group">
            Get Started Free
            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="bg-card rounded-2xl p-8 shadow-md hover:shadow-lg transition-shadow">
            <div className="h-12 w-12 rounded-xl bg-gradient-success mb-4 flex items-center justify-center">
              <Target className="h-6 w-6 text-success-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Savings Goals</h3>
            <p className="text-muted-foreground">
              Set personalized savings targets and track your progress with visual insights.
            </p>
          </div>

          <div className="bg-card rounded-2xl p-8 shadow-md hover:shadow-lg transition-shadow">
            <div className="h-12 w-12 rounded-xl bg-gradient-primary mb-4 flex items-center justify-center">
              <Brain className="h-6 w-6 text-primary-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">AI Debt Management</h3>
            <p className="text-muted-foreground">
              Get intelligent recommendations to eliminate debt faster and save on interest.
            </p>
          </div>

          <div className="bg-card rounded-2xl p-8 shadow-md hover:shadow-lg transition-shadow">
            <div className="h-12 w-12 rounded-xl bg-secondary mb-4 flex items-center justify-center">
              <Users className="h-6 w-6 text-secondary-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Group Management</h3>
            <p className="text-muted-foreground">
              Collaborate on shared expenses and financial goals with family or friends.
            </p>
          </div>

          <div className="bg-card rounded-2xl p-8 shadow-md hover:shadow-lg transition-shadow">
            <div className="h-12 w-12 rounded-xl bg-accent mb-4 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-accent-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Smart Analytics</h3>
            <p className="text-muted-foreground">
              Visualize your financial journey with beautiful charts and actionable insights.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="bg-gradient-primary rounded-3xl p-12 text-center shadow-glow">
          <h2 className="text-4xl font-bold text-primary-foreground mb-4">
            Ready to Transform Your Finances?
          </h2>
          <p className="text-xl text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            Join thousands of users who are taking control of their financial future with FinanceFlow.
          </p>
          <Button onClick={handleGetStarted} size="lg" variant="secondary">
            Start Your Journey
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 text-center text-muted-foreground">
        <p>© 2025 FinanceFlow. Built with Lovable Cloud.</p>
      </footer>
    </div>
  );
};

export default Index;
