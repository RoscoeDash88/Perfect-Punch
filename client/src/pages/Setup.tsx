import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { Lock } from "lucide-react";
import { GlassCard } from "@/components/GlassCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { getSubscriptionFeatures, isProUser } from "@/lib/subscription";
import type { WorkoutSettings } from "@shared/schema";
import { GiBoxingGlove } from "react-icons/gi";

const GOALS = [
  { id: "technique", label: "Technique", pro: false },
  { id: "conditioning", label: "Conditioning", pro: false },
  { id: "power", label: "Power", pro: true },
  { id: "speed", label: "Speed", pro: true },
  { id: "endurance", label: "Endurance", pro: true },
];

const MODES = [
  { id: "general", label: "General", pro: false },
  { id: "cardio", label: "Cardio", pro: true },
  { id: "technical", label: "Technical", pro: true },
  { id: "power", label: "Power", pro: true },
];

export default function Setup() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const isPro = isProUser(user);
  const features = getSubscriptionFeatures(user?.subscriptionTier || "free", user?.betaUnlocked);

  const [skillLevel, setSkillLevel] = useState<WorkoutSettings["skillLevel"]>("beginner");
  const [trainingGoal, setTrainingGoal] = useState<string[]>(["technique"]);
  const [trainingMode, setTrainingMode] = useState("general");
  const [totalRounds, setTotalRounds] = useState(3);
  const [roundLength, setRoundLength] = useState(3);
  const [restLength, setRestLength] = useState(60);
  const [aiCoachEnabled, setAiCoachEnabled] = useState(true);
  const [coachIntensity, setCoachIntensity] = useState<WorkoutSettings["coachIntensity"]>("moderate");

  const settings: WorkoutSettings = useMemo(() => ({
    skillLevel,
    trainingGoal,
    trainingMode,
    totalRounds,
    roundLength: isPro ? roundLength : 3,
    restLength,
    aiCoachEnabled,
    coachIntensity,
  }), [skillLevel, trainingGoal, trainingMode, totalRounds, roundLength, restLength, aiCoachEnabled, coachIntensity, isPro]);

  function toggleGoal(id: string, pro: boolean) {
    if (pro && !isPro) return;
    setTrainingGoal((prev) => prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]);
  }

  function startTraining() {
    const encoded = encodeURIComponent(JSON.stringify(settings));
    setLocation(`/timer?settings=${encoded}`);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 text-white pb-28">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-5">
        <div className="flex items-center gap-2 font-black">
          <GiBoxingGlove className="h-6 w-6 text-red-500" />
          New Workout
        </div>
        <ThemeToggle className="text-white" />
      </header>

      <div className="mx-auto max-w-3xl space-y-4 px-4">
        <GlassCard>
          <h2 className="mb-3 font-bold">Skill Level</h2>
          <div className="flex flex-wrap gap-2">
            {(["beginner", "intermediate", "advanced"] as const).map((level) => {
              const locked = level !== "beginner" && !isPro;
              return (
                <button
                  key={level}
                  type="button"
                  disabled={locked}
                  onClick={() => !locked && setSkillLevel(level)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${skillLevel === level ? "bg-gradient-to-r from-red-700 to-red-500" : "bg-white/10"} ${locked ? "opacity-60" : ""}`}
                >
                  {level}
                  {locked && <Lock className="ml-2 inline h-3 w-3" />}
                  {locked && <span className="ml-1 text-[10px] font-black text-amber-400">PRO</span>}
                </button>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="mb-3 font-bold">Training Goals</h2>
          <div className="flex flex-wrap gap-2">
            {GOALS.map((goal) => {
              const locked = goal.pro && !isPro;
              const active = trainingGoal.includes(goal.id);
              return (
                <button
                  key={goal.id}
                  type="button"
                  disabled={locked}
                  onClick={() => toggleGoal(goal.id, goal.pro)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold ${active ? "bg-gradient-to-r from-red-700 to-red-500" : "bg-white/10"} ${locked ? "opacity-60" : ""}`}
                >
                  {goal.label}
                  {locked && <Lock className="ml-2 inline h-3 w-3" />}
                  {locked && <span className="ml-1 text-[10px] font-black text-amber-400">PRO</span>}
                </button>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="mb-3 font-bold">Training Mode</h2>
          <div className="flex flex-wrap gap-2">
            {MODES.map((mode) => {
              const locked = mode.pro && !isPro;
              return (
                <button
                  key={mode.id}
                  type="button"
                  disabled={locked}
                  onClick={() => !locked && setTrainingMode(mode.id)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold ${trainingMode === mode.id ? "bg-gradient-to-r from-red-700 to-red-500" : "bg-white/10"} ${locked ? "opacity-60" : ""}`}
                >
                  {mode.label}
                  {locked && <Lock className="ml-2 inline h-3 w-3" />}
                  {locked && <span className="ml-1 text-[10px] font-black text-amber-400">PRO</span>}
                </button>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard className="space-y-6">
          <h2 className="font-bold">Timer Settings</h2>
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span>Total Rounds</span>
              <span className="font-bold">{totalRounds}</span>
            </div>
            <Slider
              min={1}
              max={features.maxRoundsPerSession}
              step={1}
              value={[totalRounds]}
              onValueChange={([v]) => setTotalRounds(v)}
            />
            {!isPro && <p className="mt-1 text-xs text-amber-400">Free plan: max 3 rounds</p>}
          </div>
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span>Round Length</span>
              <span className="font-bold">{isPro ? roundLength : 3} min</span>
            </div>
            <Slider
              min={features.minRoundLength}
              max={features.maxRoundLength}
              step={1}
              disabled={!isPro}
              value={[isPro ? roundLength : 3]}
              onValueChange={([v]) => setRoundLength(v)}
            />
            {!isPro && <p className="mt-1 text-xs text-amber-400">Free plan: fixed 3-minute rounds</p>}
          </div>
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span>Rest Length</span>
              <span className="font-bold">{restLength}s</span>
            </div>
            <Slider min={30} max={180} step={15} value={[restLength]} onValueChange={([v]) => setRestLength(v)} />
          </div>
        </GlassCard>

        <GlassCard>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">AI Coach</h2>
            <Switch checked={aiCoachEnabled} onCheckedChange={setAiCoachEnabled} />
          </div>
          {aiCoachEnabled && (
            <div className="flex flex-wrap gap-2">
              {(["relaxed", "moderate", "aggressive"] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setCoachIntensity(level)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${coachIntensity === level ? "bg-gradient-to-r from-red-700 to-red-500" : "bg-white/10"}`}
                >
                  {level}
                </button>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      <div className="fixed bottom-0 left-0 right-0 border-t border-white/10 bg-purple-950/90 p-4 backdrop-blur" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}>
        <div className="mx-auto max-w-3xl">
          <Button className="w-full rounded-full bg-gradient-to-r from-red-700 to-red-500 py-6 text-lg font-black" onClick={startTraining}>
            Start Training
          </Button>
        </div>
      </div>
    </div>
  );
}
