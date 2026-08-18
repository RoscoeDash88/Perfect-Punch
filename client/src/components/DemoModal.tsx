import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";
import { useState } from "react";

export function DemoModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl border-white/20 bg-purple-950/95 text-white">
        <DialogHeader>
          <DialogTitle>Watch a round with Boxing Coach Pro</DialogTitle>
        </DialogHeader>
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-red-900 via-purple-900 to-indigo-900 aspect-video flex items-center justify-center">
          {playing ? (
            <div className="text-center space-y-4 p-6">
              <p className="text-sm uppercase tracking-widest text-white/70">Round 1 of 3</p>
              <p className="text-6xl font-black tabular-nums">2:47</p>
              <div className="mx-auto max-w-sm rounded-2xl bg-black/40 backdrop-blur px-4 py-3">
                <p className="text-xs text-white/60">AI Coach</p>
                <p className="text-xl font-bold">ONE TWO HOOK!</p>
              </div>
              <p className="text-white/70 text-sm">Voice coach calling combinations in real time.</p>
            </div>
          ) : (
            <Button
              size="lg"
              className="rounded-full bg-gradient-to-r from-red-700 to-red-500 h-16 w-16"
              onClick={() => setPlaying(true)}
              aria-label="Play demo"
            >
              <Play className="h-7 w-7 fill-white" />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
