import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { Pause, Play, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Button } from "@/components/ui/button";
import { formatTime } from "@/lib/utils";
import {
  calloutDelayMs,
  coachPhrases,
  getRandomCombination,
  punchLabel,
  type Combination,
} from "@/lib/combinations";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { WorkoutSettings } from "@shared/schema";

type Phase = "warmup" | "work" | "rest" | "complete";

const DEFAULT_SETTINGS: WorkoutSettings = {
  skillLevel: "beginner",
  trainingGoal: ["technique"],
  trainingMode: "general",
  totalRounds: 3,
  roundLength: 3,
  restLength: 60,
  aiCoachEnabled: true,
  coachIntensity: "moderate",
};

function loadSettings(): WorkoutSettings {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("settings");
  if (!raw) return DEFAULT_SETTINGS;
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function playBell() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 800;
    gain.gain.value = 0.5;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    osc.stop(ctx.currentTime + 0.5);
    osc.onended = () => ctx.close();
  } catch {
    /* ignore */
  }
}

function speak(text: string) {
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.1;
    utterance.pitch = 0.9;
    utterance.volume = 0.9;
    window.speechSynthesis.speak(utterance);
  } catch {
    /* ignore */
  }
}

async function haptic(style: ImpactStyle) {
  try {
    if (Capacitor.isNativePlatform()) {
      await Haptics.impact({ style });
    }
  } catch {
    /* no-op on web */
  }
}

export default function Timer() {
  const settings = useMemo(loadSettings, []);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [phase, setPhase] = useState<Phase>("warmup");
  const [currentRound, setCurrentRound] = useState(1);
  const [timeLeft, setTimeLeft] = useState(10);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentCombination, setCurrentCombination] = useState<Combination | null>(null);
  const [combinationsUsed, setCombinationsUsed] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const startTimeRef = useRef(new Date());
  const mutedRef = useRef(isMuted);
  const coachRef = useRef(settings.aiCoachEnabled);
  const phaseDuration = phase === "warmup" ? 10 : phase === "work" ? settings.roundLength * 60 : phase === "rest" ? settings.restLength : 1;

  mutedRef.current = isMuted;
  coachRef.current = settings.aiCoachEnabled;

  const announce = useCallback((text: string) => {
    if (!mutedRef.current && coachRef.current) speak(text);
  }, []);

  const ring = useCallback(() => {
    if (!mutedRef.current) playBell();
    void haptic(ImpactStyle.Heavy);
  }, []);

  const saveWorkout = useCallback(async (roundsCompleted: number, combos: string[]) => {
    if (saved) return;
    setSaved(true);
    try {
      await apiRequest("POST", "/api/workouts", {
        startTime: startTimeRef.current.toISOString(),
        endTime: new Date().toISOString(),
        settings,
        roundsCompleted,
        combinations: combos,
      });
    } catch (error) {
      setSaved(false);
      toast({
        title: "Could not save workout",
        description: error instanceof Error ? error.message : "Try again from the dashboard later.",
        variant: "destructive",
      });
    }
  }, [saved, settings, toast]);

  const advancePhase = useCallback(() => {
    if (phase === "warmup") {
      setPhase("work");
      setCurrentRound(1);
      setTimeLeft(settings.roundLength * 60);
      ring();
      announce("Round one! Let's go!");
      return;
    }
    if (phase === "work") {
      if (currentRound >= settings.totalRounds) {
        setPhase("complete");
        setTimeLeft(0);
        ring();
        announce("Workout complete! Great job champion!");
        void saveWorkout(currentRound, combinationsUsed);
        return;
      }
      setPhase("rest");
      setTimeLeft(settings.restLength);
      setCurrentCombination(null);
      ring();
      announce("Rest time! Breathe and recover.");
      return;
    }
    if (phase === "rest") {
      const nextRound = currentRound + 1;
      setCurrentRound(nextRound);
      setPhase("work");
      setTimeLeft(settings.roundLength * 60);
      ring();
      announce(`Round ${nextRound}! Let's go!`);
    }
  }, [announce, combinationsUsed, currentRound, phase, ring, saveWorkout, settings]);

  useEffect(() => {
    if (isPaused || phase === "complete") return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => (t <= 1 ? 0 : t - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPaused, phase]);

  useEffect(() => {
    if (timeLeft === 0 && phase !== "complete" && !isPaused) {
      advancePhase();
    }
  }, [timeLeft, phase, isPaused, advancePhase]);

  useEffect(() => {
    if (phase !== "work" || isPaused) return;
    let cancelled = false;
    let timeout: number;

    const tick = () => {
      if (cancelled) return;
      const useCombo = Math.random() < 0.75;
      if (useCombo) {
        const combo = getRandomCombination(settings.skillLevel);
        setCurrentCombination(combo);
        setCombinationsUsed((prev) => [...prev, combo.name]);
        if (!mutedRef.current && coachRef.current) speak(combo.callout);
        void haptic(ImpactStyle.Medium);
        timeout = window.setTimeout(tick, calloutDelayMs(combo.punches.length));
      } else {
        const phrases = coachPhrases[settings.coachIntensity];
        const phrase = phrases[Math.floor(Math.random() * phrases.length)];
        if (!mutedRef.current && coachRef.current) speak(phrase);
        timeout = window.setTimeout(tick, 3000 + Math.random() * 1000);
      }
    };

    timeout = window.setTimeout(tick, 1000);
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [phase, currentRound, isPaused, settings.skillLevel, settings.coachIntensity]);

  const progress = phaseDuration > 0 ? timeLeft / phaseDuration : 0;
  const circumference = 2 * Math.PI * 136;
  const gradient =
    phase === "work"
      ? "from-red-900 via-red-800 to-purple-900"
      : phase === "rest"
        ? "from-blue-900 via-blue-800 to-purple-900"
        : "from-purple-900 via-purple-800 to-indigo-900";

  function endWorkout() {
    window.speechSynthesis.cancel();
    void saveWorkout(phase === "complete" ? currentRound : Math.max(0, currentRound - (phase === "work" ? 0 : 1)), combinationsUsed);
    setLocation("/dashboard");
  }

  return (
    <div className={`flex min-h-screen flex-col bg-gradient-to-br ${gradient} text-white`}>
      <header className="flex items-center justify-between px-4 py-4">
        <div className="rounded-full bg-black/30 px-4 py-1 text-sm font-semibold">
          Round {Math.min(currentRound, settings.totalRounds)} of {settings.totalRounds}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="text-white" onClick={() => setIsMuted((m) => !m)} aria-label="Mute">
            {isMuted ? <VolumeX /> : <Volume2 />}
          </Button>
          <Button variant="ghost" size="icon" className="text-white" onClick={endWorkout} aria-label="End workout">
            <X />
          </Button>
        </div>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center px-4">
        <p className="mb-3 text-sm uppercase tracking-[0.3em] text-white/70">
          {phase === "warmup" ? "Warmup" : phase === "work" ? "Work" : phase === "rest" ? "Rest" : "Complete"}
        </p>
        <svg width="300" height="300" viewBox="0 0 300 300" className="-rotate-90">
          <circle cx="150" cy="150" r="136" stroke="rgba(255,255,255,0.15)" strokeWidth="12" fill="none" />
          <circle
            cx="150"
            cy="150"
            r="136"
            stroke="white"
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            className="transition-[stroke-dashoffset] duration-1000 ease-linear"
          />
        </svg>
        <div className="-mt-[210px] mb-[90px] text-center">
          <div className={`text-7xl font-black tabular-nums ${timeLeft <= 5 && phase !== "complete" ? "animate-pulse" : ""}`}>
            {phase === "complete" ? "DONE" : formatTime(timeLeft)}
          </div>
        </div>

        {currentCombination && phase === "work" && (
          <div className="mb-8 w-full max-w-sm rounded-2xl bg-black/40 px-5 py-4 text-center backdrop-blur">
            <p className="text-xs uppercase tracking-widest text-white/60">{currentCombination.name}</p>
            <p className="text-2xl font-black">{currentCombination.callout}</p>
            <p className="mt-1 text-sm text-white/70">{currentCombination.punches.map(punchLabel).join(" · ")}</p>
          </div>
        )}

        {phase === "complete" && (
          <div className="mb-8 text-center">
            <p className="text-2xl font-black">Workout complete</p>
            <p className="text-white/70">Great job, champion.</p>
            <Button className="mt-4 rounded-full bg-gradient-to-r from-red-700 to-red-500" onClick={() => setLocation("/dashboard")}>
              Back to Dashboard
            </Button>
          </div>
        )}

        {phase !== "complete" && (
          <div className="flex gap-4">
            <Button
              size="lg"
              className="rounded-full bg-white/15 px-8"
              onClick={() => {
                setIsPaused((p) => {
                  const next = !p;
                  if (next) window.speechSynthesis.cancel();
                  return next;
                });
              }}
            >
              {isPaused ? <Play className="mr-2 h-5 w-5" /> : <Pause className="mr-2 h-5 w-5" />}
              {isPaused ? "Resume" : "Pause"}
            </Button>
            <Button size="lg" variant="outline" className="rounded-full border-white/30 bg-white/10 text-white" onClick={advancePhase}>
              <SkipForward className="mr-2 h-5 w-5" /> Skip
            </Button>
          </div>
        )}
      </div>

      <footer className="flex justify-center gap-4 px-4 py-5 text-xs uppercase tracking-widest text-white/60">
        <span>{settings.skillLevel}</span>
        <span>{settings.totalRounds} rounds</span>
        <span>{settings.roundLength} min</span>
      </footer>
    </div>
  );
}
