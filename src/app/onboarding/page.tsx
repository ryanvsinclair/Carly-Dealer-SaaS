"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const checkStatus = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      // Check if they have memberships now
      const { data: memberships } = await supabase
        .from("dealer_memberships")
        .select("id")
        .eq("user_id", user.id)
        .eq("status", "active");

      if (memberships && memberships.length > 0) {
        router.push("/");
      }
    };

    checkStatus();
  }, [router, supabase]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Access Pending</CardTitle>
          <CardDescription>
            You don't have access to any dealerships yet.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Please contact your dealership administrator to be added to a
            dealership, or create a new dealership from the signup page.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
