import { useState } from "react";
import { useLocation } from "wouter";
import { Bell, HelpCircle, LogOut, Shield, Trash2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { GlassCard } from "@/components/GlassCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/components/ThemeProvider";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { getSubscriptionFeatures, isProUser, PRO_ANNUAL_SAVINGS } from "@/lib/subscription";

export default function Profile() {
  const { user, logoutMutation } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [notifications, setNotifications] = useState(() => localStorage.getItem("notifications") !== "off");
  const { data: status } = useQuery<{
    tier: string;
    status: string;
    weeklyWorkouts: number;
    weeklyLimit: number | null;
    betaMode?: boolean;
  }>({ queryKey: ["/api/subscriptions/status"] });

  const pro = isProUser(user);
  const features = getSubscriptionFeatures(user?.subscriptionTier || "free", user?.betaUnlocked);

  async function checkout(plan: "monthly" | "annual") {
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

  async function cancelSub() {
    try {
      await apiRequest("POST", "/api/stripe/cancel-subscription");
      toast({ title: "Subscription cancelled" });
      window.location.reload();
    } catch (error) {
      toast({ title: "Cancel failed", description: error instanceof Error ? error.message : "", variant: "destructive" });
    }
  }

  async function deleteAccount() {
    try {
      await apiRequest("DELETE", "/api/auth/account");
      setLocation("/");
    } catch (error) {
      toast({ title: "Could not delete account", description: error instanceof Error ? error.message : "", variant: "destructive" });
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 text-white">
      <header className="mx-auto flex max-w-2xl items-center justify-between px-4 py-5">
        <h1 className="text-xl font-black">Profile</h1>
        <ThemeToggle className="text-white" />
      </header>

      <div className="mx-auto max-w-2xl space-y-4 px-4 pb-16">
        <GlassCard>
          <p className="text-2xl font-black">{user?.firstName} {user?.lastName}</p>
          <p className="text-white/70">{user?.email}</p>
          {user?.memberSince && (
            <p className="mt-2 text-sm text-white/50">Member since {format(new Date(user.memberSince), "MMMM yyyy")}</p>
          )}
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold">Current plan</p>
              <p className="text-sm text-white/70">
                {user?.betaUnlocked ? "Beta — full Pro unlocked" : pro ? "Pro" : "Free"} · {status?.status || "active"}
              </p>
            </div>
            <Badge variant={pro ? "pro" : "secondary"}>{user?.betaUnlocked ? "BETA" : pro ? "PRO" : "FREE"}</Badge>
          </div>
          <p className="mt-3 text-sm text-white/70">
            Workouts this week: {status?.weeklyWorkouts ?? 0}
            {features.maxWorkoutsPerWeek === Infinity ? " / unlimited" : ` / ${features.maxWorkoutsPerWeek}`}
          </p>
          {user?.betaUnlocked && (
            <p className="mt-3 text-sm text-amber-300">
              Beta testers have every combination, round length, and workout slot unlocked. Stripe is not required.
            </p>
          )}
          {!pro && !user?.betaUnlocked && (
            <div className="mt-4 grid gap-2">
              <Button className="rounded-full bg-gradient-to-r from-red-700 to-red-500" onClick={() => checkout("monthly")}>
                Upgrade monthly $3.99
              </Button>
              <Button variant="outline" className="rounded-full border-white/30 bg-white/10 text-white" onClick={() => checkout("annual")}>
                Upgrade annual $36 — save {PRO_ANNUAL_SAVINGS}%
              </Button>
            </div>
          )}
          {pro && !user?.betaUnlocked && (
            <Button variant="outline" className="mt-4 w-full rounded-full border-white/30 bg-white/10 text-white" onClick={cancelSub}>
              Cancel Subscription
            </Button>
          )}
        </GlassCard>

        <GlassCard className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3"><Bell className="h-4 w-4" /> Notifications</div>
            <Switch
              checked={notifications}
              onCheckedChange={(v) => {
                setNotifications(v);
                localStorage.setItem("notifications", v ? "on" : "off");
              }}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>Dark Mode</div>
            <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} />
          </div>
          <Separator />
          <a href="mailto:support@boxingcoachpro.app" className="flex items-center gap-3 text-sm">
            <HelpCircle className="h-4 w-4" /> Help & Support
          </a>
          <Separator />
          <a href="https://boxingcoachpro.app/privacy" className="flex items-center gap-3 text-sm" target="_blank" rel="noreferrer">
            <Shield className="h-4 w-4" /> Privacy Policy
          </a>
        </GlassCard>

        <GlassCard className="space-y-3">
          <p className="font-bold">Account</p>
          <Button
            variant="outline"
            className="w-full rounded-full border-white/30 bg-white/10 text-white"
            onClick={async () => {
              await logoutMutation.mutateAsync();
              setLocation("/");
            }}
          >
            <LogOut className="mr-2 h-4 w-4" /> Sign Out
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="w-full rounded-full">
                <Trash2 className="mr-2 h-4 w-4" /> Delete Account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border-white/20 bg-purple-950 text-white">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                <AlertDialogDescription className="text-white/70">
                  This permanently removes your workouts and cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={deleteAccount}>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </GlassCard>
      </div>
    </div>
  );
}
