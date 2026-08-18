import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 text-white">
      <h1 className="text-6xl font-black">404</h1>
      <p className="mt-2 text-white/70">That round doesn't exist.</p>
      <Link href="/">
        <Button className="mt-6 rounded-full bg-gradient-to-r from-red-700 to-red-500">Back to camp</Button>
      </Link>
    </div>
  );
}
