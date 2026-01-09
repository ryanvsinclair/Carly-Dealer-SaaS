"use client";

import { NavigationShell } from "@/components/navigation-shell";
import { DomainHeader } from "@/components/domain-header";
import { MessagingContent } from "@/components/messaging/messaging-content";
import { useDealerAuth } from "@/lib/auth/use-dealer-auth";
import { useProfileGuard } from "@/lib/auth/use-profile-guard";

export default function MessagingPage() {
  useDealerAuth();
  const { checking } = useProfileGuard();

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <NavigationShell>
      <DomainHeader title="Messaging" />
      <MessagingContent />
    </NavigationShell>
  );
}
