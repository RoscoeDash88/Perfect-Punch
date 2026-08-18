import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { format } from "date-fns";
import { Flame, Heart, Plus, Trash2, User } from "lucide-react";
import { GiBoxingGlove } from "react-icons/gi";
import { GlassCard } from "@/components/GlassCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Workout } from "@shared/schema";

function streak(workouts: Workout[]): number {
  if (!workouts.length) return 0;
  const days = new Set(workouts.map((w) => new Date(w.startTime).toDateString()));
  let count = 0;
  const cursor = new Date();
  while (days.has(cursor.toDateString())) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data } = useQuery<Workout[] | null>({ queryKey: ["/api/workouts"] });
  const workouts = data ?? [];

  const favoriteMutation = useMutation({
    mutationFn: ({ id, isFavorite }: { id: number; isFavorite: boolean }) =>
      apiRequest("PATCH", `/api/workouts/${id}`, { isFavorite }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/workouts"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/workouts/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workouts"] });
      toast({ title: "Workout deleted" });
    },
  });

  const totalRounds = workouts.reduce((sum, w) => sum + (w.roundsCompleted || 0), 0);
  const combosLearned = new Set(workouts.flatMap((w) => w.combinations || [])).size;
  const favorites = workouts.filter((w) => w.isFavorite);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 text-white">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        <div className="flex items-center gap-2 font-black">
          <GiBoxingGlove className="h-6 w-6 text-red-500" />
          Boxing Coach Pro
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle className="text-white" />
          <Link href="/profile">
            <Button variant="ghost" size="icon" className="text-white" aria-label="Profile">
              <User />
            </Button>
          </Link>
          <Link href="/setup">
            <Button className="rounded-full bg-gradient-to-r from-red-700 to-red-500">
              <Plus className="mr-1 h-4 w-4" /> New Workout
            </Button>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 pb-12">
        <h1 className="mb-6 text-3xl font-black">
          Welcome back{user?.firstName ? `, ${user.firstName}` : ""}
        </h1>
        {user?.betaUnlocked && (
          <p className="-mt-4 mb-6 text-sm text-amber-300">Beta mode is on — all Pro features are unlocked for testers.</p>
        )}
        <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ["Workouts", workouts.length],
            ["Rounds", totalRounds],
            ["Combos learned", combosLearned],
            ["Streak", `${streak(workouts)}d`],
          ].map(([label, value]) => (
            <GlassCard key={label as string} className="p-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-white/60">
                {label === "Streak" && <Flame className="h-3 w-3 text-amber-400" />}
                {label}
              </div>
              <div className="mt-1 text-3xl font-black">{value}</div>
            </GlassCard>
          ))}
        </div>

        <Tabs defaultValue="recent">
          <TabsList>
            <TabsTrigger value="recent">Recent</TabsTrigger>
            <TabsTrigger value="favorites">Favorites</TabsTrigger>
          </TabsList>
          <TabsContent value="recent">
            <WorkoutList workouts={workouts} onFavorite={favoriteMutation.mutate} onDelete={deleteMutation.mutate} />
          </TabsContent>
          <TabsContent value="favorites">
            <WorkoutList workouts={favorites} onFavorite={favoriteMutation.mutate} onDelete={deleteMutation.mutate} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function WorkoutList({
  workouts,
  onFavorite,
  onDelete,
}: {
  workouts: Workout[];
  onFavorite: (args: { id: number; isFavorite: boolean }) => void;
  onDelete: (id: number) => void;
}) {
  if (!workouts.length) {
    return (
      <GlassCard className="text-center">
        <p className="text-lg font-bold">No workouts yet</p>
        <p className="mt-1 text-sm text-white/70">Lace up and start your first round.</p>
        <Link href="/setup">
          <Button className="mt-4 rounded-full bg-gradient-to-r from-red-700 to-red-500">Start Training</Button>
        </Link>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-3">
      {workouts.map((workout) => (
        <GlassCard key={workout.id} className="flex items-center justify-between p-4">
          <div>
            <p className="font-bold">{format(new Date(workout.startTime), "MMM d, yyyy · p")}</p>
            <p className="text-sm text-white/70">
              {workout.roundsCompleted || 0} rounds · {workout.combinations?.length || 0} combos · {workout.settings?.skillLevel || "beginner"}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className={workout.isFavorite ? "text-red-400" : "text-white/60"}
              onClick={() => onFavorite({ id: workout.id, isFavorite: !workout.isFavorite })}
              aria-label="Favorite"
            >
              <Heart className={workout.isFavorite ? "fill-red-400" : ""} />
            </Button>
            <Button variant="ghost" size="icon" className="text-white/60" onClick={() => onDelete(workout.id)} aria-label="Delete">
              <Trash2 />
            </Button>
          </div>
        </GlassCard>
      ))}
    </div>
  );
}
