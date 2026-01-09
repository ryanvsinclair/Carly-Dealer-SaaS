"use client";

import { NavigationShell } from "@/components/navigation-shell";
import { DomainHeader } from "@/components/domain-header";
import { SettingsContent } from "@/components/settings/settings-content";
import { useDealerAuth } from "@/lib/auth/use-dealer-auth";

export default function SettingsPage() {
  useDealerAuth();

  return (
    <NavigationShell>
      <DomainHeader title="Settings" />
      <SettingsContent />
    </NavigationShell>
  );
}
