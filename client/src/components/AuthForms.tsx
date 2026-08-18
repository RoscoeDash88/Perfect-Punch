import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, signupSchema, type LoginInput, type SignupInput } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

function parseError(error: unknown): string {
  if (!(error instanceof Error)) return "Something went wrong";
  try {
    const parsed = JSON.parse(error.message);
    if (parsed?.message) return parsed.message;
  } catch {
    /* plain text */
  }
  return error.message || "Something went wrong";
}

export function LoginForm({ onSuccess }: { onSuccess?: () => void }) {
  const { loginMutation } = useAuth();
  const { toast } = useToast();
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        try {
          await loginMutation.mutateAsync(values);
          toast({ title: "Welcome back" });
          onSuccess?.();
        } catch (error) {
          toast({ title: "Login failed", description: parseError(error), variant: "destructive" });
        }
      })}
    >
      <div className="space-y-2">
        <Label htmlFor="login-email">Email</Label>
        <Input id="login-email" type="email" autoComplete="email" {...form.register("email")} />
        {form.formState.errors.email && (
          <p className="text-sm text-red-400">{form.formState.errors.email.message}</p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="login-password">Password</Label>
        <Input id="login-password" type="password" autoComplete="current-password" {...form.register("password")} />
        {form.formState.errors.password && (
          <p className="text-sm text-red-400">{form.formState.errors.password.message}</p>
        )}
      </div>
      <Button type="submit" className="w-full rounded-full bg-gradient-to-r from-red-700 to-red-500" disabled={loginMutation.isPending}>
        {loginMutation.isPending ? "Signing in..." : "Sign In"}
      </Button>
    </form>
  );
}

export function SignupForm({ onSuccess }: { onSuccess?: () => void }) {
  const { signupMutation } = useAuth();
  const { toast } = useToast();
  const form = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { email: "", password: "", confirmPassword: "", firstName: "", lastName: "" },
  });

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        try {
          await signupMutation.mutateAsync(values);
          toast({ title: "Account created", description: "Let's get you in the ring." });
          onSuccess?.();
        } catch (error) {
          toast({ title: "Signup failed", description: parseError(error), variant: "destructive" });
        }
      })}
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="signup-first">First name</Label>
          <Input id="signup-first" autoComplete="given-name" {...form.register("firstName")} />
          {form.formState.errors.firstName && (
            <p className="text-sm text-red-400">{form.formState.errors.firstName.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="signup-last">Last name</Label>
          <Input id="signup-last" autoComplete="family-name" {...form.register("lastName")} />
          {form.formState.errors.lastName && (
            <p className="text-sm text-red-400">{form.formState.errors.lastName.message}</p>
          )}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="signup-email">Email</Label>
        <Input id="signup-email" type="email" autoComplete="email" {...form.register("email")} />
        {form.formState.errors.email && (
          <p className="text-sm text-red-400">{form.formState.errors.email.message}</p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="signup-password">Password</Label>
        <Input id="signup-password" type="password" autoComplete="new-password" {...form.register("password")} />
        {form.formState.errors.password && (
          <p className="text-sm text-red-400">{form.formState.errors.password.message}</p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="signup-confirm">Confirm password</Label>
        <Input id="signup-confirm" type="password" autoComplete="new-password" {...form.register("confirmPassword")} />
        {form.formState.errors.confirmPassword && (
          <p className="text-sm text-red-400">{form.formState.errors.confirmPassword.message}</p>
        )}
      </div>
      <Button type="submit" className="w-full rounded-full bg-gradient-to-r from-red-700 to-red-500" disabled={signupMutation.isPending}>
        {signupMutation.isPending ? "Creating account..." : "Create Free Account"}
      </Button>
    </form>
  );
}

export function AuthForms() {
  const [mode, setMode] = useState<"login" | "signup">("signup");

  return (
    <div>
      <div className="mb-6 flex rounded-full bg-black/30 p-1">
        <button
          type="button"
          className={`flex-1 rounded-full py-2 text-sm font-semibold transition ${mode === "signup" ? "bg-gradient-to-r from-red-700 to-red-500 text-white" : "text-white/70"}`}
          onClick={() => setMode("signup")}
        >
          Sign Up
        </button>
        <button
          type="button"
          className={`flex-1 rounded-full py-2 text-sm font-semibold transition ${mode === "login" ? "bg-gradient-to-r from-red-700 to-red-500 text-white" : "text-white/70"}`}
          onClick={() => setMode("login")}
        >
          Log In
        </button>
      </div>
      {mode === "signup" ? <SignupForm /> : <LoginForm />}
    </div>
  );
}
