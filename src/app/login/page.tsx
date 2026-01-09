"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [dealershipCode, setDealershipCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Step 1: Authenticate user
      const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw signInError;
      if (!authData.user) throw new Error("Authentication failed");

      // Step 2: Resolve profile
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("seller_type")
        .eq("id", authData.user.id)
        .single();

      if (profileError) throw profileError;

      // Route based on seller_type
      if (profile.seller_type === "consumer") {
        router.push("/marketplace");
        return;
      }

      // Step 3: Validate dealership code
      const { data: dealership, error: dealershipError } = await supabase
        .from("dealerships")
        .select("id, name, dealership_code")
        .eq("dealership_code", dealershipCode)
        .eq("status", "active")
        .single();

      if (dealershipError || !dealership) {
        await supabase.auth.signOut();
        throw new Error("Invalid dealership code");
      }

      // Step 4: Validate membership
      const { data: membership, error: membershipError } = await supabase
        .from("dealer_memberships")
        .select("role, status")
        .eq("user_id", authData.user.id)
        .eq("dealership_id", dealership.id)
        .eq("status", "active")
        .single();

      if (membershipError || !membership) {
        await supabase.auth.signOut();
        throw new Error("You do not have access to this dealership");
      }

      // Set dealership context in localStorage
      localStorage.setItem("activeDealershipId", dealership.id);
      localStorage.setItem("activeDealershipCode", dealership.dealership_code);
      localStorage.setItem("activeDealershipName", dealership.name);
      localStorage.setItem("activeRole", membership.role);

      // Success - go to dashboard
      router.push("/");
    } catch (error: any) {
      setError(error.message || "Failed to login");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">Carly Dealer</CardTitle>
          <CardDescription>Sign in to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="dealership-code">Dealership Code</Label>
              <Input
                id="dealership-code"
                type="text"
                placeholder="12345678"
                value={dealershipCode}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  if (value.length <= 8) {
                    setDealershipCode(value);
                  }
                }}
                maxLength={8}
                required
              />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <a href="/signup" className="text-primary hover:underline">
              Sign up
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
