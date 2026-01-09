"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();

  // Create Dealership State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [dealershipName, setDealershipName] = useState("");
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState("");

  // Join Dealership State
  const [joinEmail, setJoinEmail] = useState("");
  const [joinPassword, setJoinPassword] = useState("");
  const [dealershipCode, setDealershipCode] = useState("");
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinError, setJoinError] = useState("");

  const handleCreateDealership = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateLoading(true);
    setCreateError("");

    try {
      // Step 1: Sign up user
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError) throw signUpError;
      if (!authData.user) throw new Error("User creation failed");

      // Step 2: Create dealership with owner role
      const { data: dealershipData, error: rpcError } = await supabase.rpc(
        "create_dealership_with_owner",
        {
          p_user_id: authData.user.id,
          p_dealership_name: dealershipName,
        }
      );

      if (rpcError) throw rpcError;

      // Success - redirect owner to profile setup
      router.push("/dealer/onboarding/dealership-profile");
    } catch (error: any) {
      setCreateError(error.message || "Failed to create dealership");
      setCreateLoading(false);
    }
  };

  const handleJoinDealership = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinLoading(true);
    setJoinError("");

    try {
      // Step 1: Validate dealership code exists
      const { data: dealership, error: validateError } = await supabase
        .from("dealerships")
        .select("id")
        .eq("dealership_code", dealershipCode)
        .eq("status", "active")
        .single();

      if (validateError || !dealership) {
        throw new Error("Invalid dealership code");
      }

      // Step 2: Sign up user
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: joinEmail,
        password: joinPassword,
      });

      if (signUpError) throw signUpError;
      if (!authData.user) throw new Error("User creation failed");

      // Step 3: Join dealership
      const { data: membershipData, error: rpcError } = await supabase.rpc(
        "join_dealership",
        {
          p_user_id: authData.user.id,
          p_dealership_code: dealershipCode,
          p_default_role: "sales",
        }
      );

      if (rpcError) throw rpcError;

      // Success - redirect to dashboard
      router.push("/");
    } catch (error: any) {
      setJoinError(error.message || "Failed to join dealership");
      setJoinLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">Carly Dealer</CardTitle>
          <CardDescription>Create or join a dealership</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="create">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="create">Create Dealership</TabsTrigger>
              <TabsTrigger value="join">Join Dealership</TabsTrigger>
            </TabsList>

            <TabsContent value="create">
              <form onSubmit={handleCreateDealership} className="space-y-4">
                <div>
                  <Label htmlFor="dealership-name">Dealership Name</Label>
                  <Input
                    id="dealership-name"
                    type="text"
                    placeholder="Acme Motors"
                    value={dealershipName}
                    onChange={(e) => setDealershipName(e.target.value)}
                    required
                  />
                </div>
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
                {createError && (
                  <p className="text-sm text-red-500">{createError}</p>
                )}
                <Button type="submit" className="w-full" disabled={createLoading}>
                  {createLoading ? "Creating..." : "Create Dealership"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="join">
              <form onSubmit={handleJoinDealership} className="space-y-4">
                <div>
                  <Label htmlFor="dealership-code">Dealership Code</Label>
                  <Input
                    id="dealership-code"
                    type="text"
                    placeholder="12345678"
                    value={dealershipCode}
                    onChange={(e) => setDealershipCode(e.target.value)}
                    maxLength={8}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="join-email">Email</Label>
                  <Input
                    id="join-email"
                    type="email"
                    placeholder="you@example.com"
                    value={joinEmail}
                    onChange={(e) => setJoinEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="join-password">Password</Label>
                  <Input
                    id="join-password"
                    type="password"
                    placeholder="••••••••"
                    value={joinPassword}
                    onChange={(e) => setJoinPassword(e.target.value)}
                    required
                  />
                </div>
                {joinError && (
                  <p className="text-sm text-red-500">{joinError}</p>
                )}
                <Button type="submit" className="w-full" disabled={joinLoading}>
                  {joinLoading ? "Joining..." : "Join Dealership"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
