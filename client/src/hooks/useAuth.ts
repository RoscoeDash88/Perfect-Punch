import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { LoginInput, SignupInput, User } from "@shared/schema";

export function useAuth() {
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: (data: LoginInput) => apiRequest("POST", "/api/auth/simple/login", data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] }),
  });

  const signupMutation = useMutation({
    mutationFn: (data: SignupInput) => apiRequest("POST", "/api/auth/simple/signup", data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] }),
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/auth/logout"),
    onSuccess: () => queryClient.clear(),
  });

  return { user: user ?? null, isLoading, loginMutation, signupMutation, logoutMutation };
}
