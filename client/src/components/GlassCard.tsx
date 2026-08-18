import { cn } from "@/lib/utils";

export function GlassCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("bg-white/10 dark:bg-black/20 backdrop-blur-lg rounded-2xl p-6 border border-white/20", className)}>
      {children}
    </div>
  );
}
