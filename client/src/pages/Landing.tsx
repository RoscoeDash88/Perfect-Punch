import { useState } from "react";
import { Redirect } from "wouter";
import { motion } from "framer-motion";
import { Mic, Timer, BookOpen, LineChart, Check, Play } from "lucide-react";
import { GiBoxingGlove } from "react-icons/gi";
import { AuthForms } from "@/components/AuthForms";
import { DemoModal } from "@/components/DemoModal";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  PRO_MONTHLY_PRICE,
  PRO_ANNUAL_PRICE,
  PRO_ANNUAL_MONTHLY_EQUIVALENT,
  PRO_ANNUAL_SAVINGS,
} from "@/lib/subscription";

export default function Landing() {
  const { user, isLoading, betaMode, demoCredentials, demoLoginMutation } = useAuth();
  const { toast } = useToast();
  const [demoOpen, setDemoOpen] = useState(false);

  if (!isLoading && user) {
    return <Redirect to="/dashboard" />;
  }

  async function enterBeta() {
    try {
      await demoLoginMutation.mutateAsync();
    } catch (error) {
      toast({
        title: "Demo login failed",
        description: error instanceof Error ? error.message : "Is BETA_MODE enabled on the server?",
        variant: "destructive",
      });
    }
  }

  async function startCheckout(plan: "monthly" | "annual") {
    if (!user) {
      document.getElementById("auth")?.scrollIntoView({ behavior: "smooth" });
      toast({ title: "Create a free account first", description: "Then you can upgrade to Pro." });
      return;
    }
    try {
      const data = await apiRequest("POST", "/api/stripe/create-checkout-session", { plan });
      window.location.href = data.url;
    } catch (error) {
      toast({
        title: "Checkout unavailable",
        description: error instanceof Error ? error.message : "Try again later",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 text-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2 font-black text-xl">
          <GiBoxingGlove className="h-7 w-7 text-red-500" />
          Boxing Coach Pro
        </div>
        <a href="#auth" className="text-sm font-semibold text-white/80 hover:text-white">Sign in</a>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-16 pt-8 md:grid-cols-2">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl font-black leading-tight md:text-6xl"
          >
            Train Like A Champion
          </motion.h1>
          <p className="mt-4 max-w-xl text-lg text-white/80">
            Real-time round timer with an AI voice coach calling 99 boxing combinations. Built for bag work, shadowboxing, and fight camp.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {betaMode ? (
              <Button
                size="lg"
                className="rounded-full bg-gradient-to-r from-red-700 to-red-500 px-8"
                onClick={enterBeta}
                disabled={demoLoginMutation.isPending}
              >
                {demoLoginMutation.isPending ? "Entering beta..." : "Enter Beta — no signup"}
              </Button>
            ) : (
              <a href="#auth">
                <Button size="lg" className="rounded-full bg-gradient-to-r from-red-700 to-red-500 px-8">
                  Start Free
                </Button>
              </a>
            )}
            <Button size="lg" variant="outline" className="rounded-full border-white/30 bg-white/10 text-white" onClick={() => setDemoOpen(true)}>
              <Play className="mr-2 h-4 w-4" /> Watch Demo
            </Button>
          </div>
          {betaMode && demoCredentials && (
            <p className="mt-4 text-sm text-white/70">
              Shared tester login: <span className="font-mono text-white">{demoCredentials.email}</span> / <span className="font-mono text-white">{demoCredentials.password}</span>
            </p>
          )}
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative flex aspect-square items-center justify-center"
        >
          <div className="absolute inset-8 rounded-full bg-gradient-to-br from-red-600/40 to-indigo-500/30 blur-3xl" />
          <GiBoxingGlove className="relative h-56 w-56 text-red-500 drop-shadow-[0_0_40px_rgba(239,68,68,0.6)]" />
        </motion.div>
      </section>

      <section className="border-y border-white/10 bg-black/20">
        <div className="mx-auto grid max-w-6xl grid-cols-3 divide-x divide-white/10 px-6 py-8 text-center">
          {[
            ["10,000+", "Fighters"],
            ["99", "Combinations"],
            ["3", "Skill Levels"],
          ].map(([value, label]) => (
            <div key={label}>
              <div className="text-3xl font-black">{value}</div>
              <div className="text-sm text-white/70">{label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="mb-8 text-center text-3xl font-black">Everything you need in the gym</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Mic, title: "AI Voice Coach", body: "Spoken callouts and motivation at your intensity." },
            { icon: Timer, title: "Round Timer", body: "Warmup, work, and rest phases with a gym bell." },
            { icon: BookOpen, title: "Combination Library", body: "99 combos from beginner jabs to championship sequences." },
            { icon: LineChart, title: "Workout Tracking", body: "History, favorites, streaks, and weekly progress." },
          ].map((feature) => (
            <GlassCard key={feature.title}>
              <feature.icon className="mb-3 h-8 w-8 text-red-400" />
              <h3 className="font-bold">{feature.title}</h3>
              <p className="mt-2 text-sm text-white/70">{feature.body}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16" id="pricing">
        <h2 className="mb-8 text-center text-3xl font-black">Simple pricing</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <GlassCard>
            <p className="text-sm uppercase tracking-widest text-white/60">Free</p>
            <p className="mt-2 text-4xl font-black">$0</p>
            <ul className="mt-6 space-y-2 text-sm text-white/80">
              {["3 workouts per week", "Max 3 rounds", "Fixed 3-minute rounds", "Beginner combinations"].map((item) => (
                <li key={item} className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> {item}</li>
              ))}
            </ul>
            <a href="#auth">
              <Button className="mt-6 w-full rounded-full bg-white/10">Start Free</Button>
            </a>
          </GlassCard>
          <GlassCard className="border-red-400/40">
            <p className="text-sm uppercase tracking-widest text-amber-400">Pro</p>
            <p className="mt-2 text-4xl font-black">${PRO_MONTHLY_PRICE}<span className="text-lg font-semibold text-white/60">/mo</span></p>
            <p className="text-sm text-white/70">or ${PRO_ANNUAL_PRICE}/yr (${PRO_ANNUAL_MONTHLY_EQUIVALENT}/mo) — save {PRO_ANNUAL_SAVINGS}%</p>
            <ul className="mt-6 space-y-2 text-sm text-white/80">
              {["Unlimited workouts", "Up to 12 rounds", "1–5 minute rounds", "All 99 combinations"].map((item) => (
                <li key={item} className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> {item}</li>
              ))}
            </ul>
            <div className="mt-6 grid gap-2">
              <Button className="rounded-full bg-gradient-to-r from-red-700 to-red-500" onClick={() => startCheckout("monthly")}>
                Go Pro Monthly
              </Button>
              <Button variant="outline" className="rounded-full border-white/30 bg-white/10 text-white" onClick={() => startCheckout("annual")}>
                Go Pro Annual — save {PRO_ANNUAL_SAVINGS}%
              </Button>
            </div>
          </GlassCard>
        </div>
      </section>

      <section id="auth" className="mx-auto max-w-md px-6 pb-20">
        <GlassCard>
          <h2 className="mb-2 text-center text-2xl font-black">Join the camp</h2>
          <p className="mb-6 text-center text-sm text-white/70">Create a free account and start training in minutes.</p>
          <AuthForms />
        </GlassCard>
      </section>

      <footer className="border-t border-white/10 px-6 py-8 text-center text-sm text-white/50">
        Boxing Coach Pro · Health & Fitness · Voice coaching uses on-device text-to-speech
      </footer>
      <DemoModal open={demoOpen} onOpenChange={setDemoOpen} />
    </div>
  );
}
