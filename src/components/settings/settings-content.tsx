"use client";

import { useState, useEffect } from "react";
import { User, Users, Plug, Settings as SettingsIcon, Save, Copy, Building2, AlertCircle, X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useDealerContext } from "@/lib/auth/dealer-context";
import { useToast } from "@/components/ui/use-toast";
import Link from "next/link";
import { useGlobalDealerGuard } from "@/lib/auth/use-global-dealer-guard";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function SettingsContent() {
  useGlobalDealerGuard();
  const router = useRouter();
  const supabase = createClient();
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const { dealershipName, dealershipCode, activeRole, activeDealershipId } = useDealerContext();
  const { toast } = useToast();

  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [error, setError] = useState("");
  const [profileComplete, setProfileComplete] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  
  const [profileData, setProfileData] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    department: "",
  });

  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [loadingTeam, setLoadingTeam] = useState(false);
  
  const [allowedDomains, setAllowedDomains] = useState<string[]>([]);
  const [newDomain, setNewDomain] = useState("");
  const [savingDomains, setSavingDomains] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  useEffect(() => {
    loadUserProfile();
    loadTeamMembers();
    loadAllowedDomains();
  }, [activeDealershipId]);

  const loadUserProfile = async () => {
    setLoadingProfile(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      setUserEmail(user.email || "");

      const { data: membership } = await supabase
        .from("dealer_memberships")
        .select("first_name, last_name, phone, department, profile_complete")
        .eq("user_id", user.id)
        .eq("dealership_id", activeDealershipId)
        .eq("status", "active")
        .single();

      if (membership) {
        setProfileData({
          first_name: membership.first_name || "",
          last_name: membership.last_name || "",
          phone: membership.phone || "",
          department: membership.department || "",
        });
        setProfileComplete(membership.profile_complete || false);
      }
    } catch (err: any) {
      console.error("Error loading profile:", err);
    } finally {
      setLoadingProfile(false);
    }
  };

  const loadTeamMembers = async () => {
    setLoadingTeam(true);
    try {
      const { data, error } = await supabase
        .from("dealer_memberships")
        .select(`
          id,
          role,
          status,
          first_name,
          last_name,
          phone,
          department,
          user_id
        `)
        .eq("dealership_id", activeDealershipId)
        .order("created_at", { ascending: true });

      if (error) throw error;

      // Fetch emails separately from auth.users via profiles table
      const userIds = (data || []).map((m: any) => m.user_id).filter(Boolean);
      
      const { data: profilesData } = userIds.length > 0 
        ? await supabase
            .from("profiles")
            .select("id, email")
            .in("id", userIds)
        : { data: [] };

      const profilesMap = new Map(
        (profilesData || []).map((p: any) => [p.id, p.email])
      );

      const membersWithEmail = (data || []).map((member: any) => ({
        ...member,
        email: profilesMap.get(member.user_id) || "",
      }));

      setTeamMembers(membersWithEmail);
    } catch (err: any) {
      console.error("Error loading team members:", err);
    } finally {
      setLoadingTeam(false);
    }
  };

  const loadAllowedDomains = async () => {
    try {
      const { data, error } = await supabase
        .from("dealerships")
        .select("allowed_email_domains")
        .eq("id", activeDealershipId)
        .single();

      if (error) throw error;

      setAllowedDomains(data?.allowed_email_domains || []);
    } catch (err: any) {
      console.error("Error loading allowed domains:", err);
    }
  };

  const handleProfileChange = (field: string, value: string) => {
    setProfileData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    setError("");

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Validate required fields
      if (!profileData.first_name || !profileData.last_name || !profileData.phone || !profileData.department) {
        throw new Error("Please fill in all required fields");
      }

      // UPSERT: Update if exists, insert if not
      const { error: upsertError } = await supabase
        .from("dealer_memberships")
        .update({
          first_name: profileData.first_name,
          last_name: profileData.last_name,
          phone: profileData.phone,
          department: profileData.department,
          profile_complete: true,
        })
        .eq("user_id", user.id)
        .eq("dealership_id", activeDealershipId);

      if (upsertError) {
        console.error("Supabase error:", upsertError);
        throw new Error(`Failed to save profile: ${upsertError.message}`);
      }

      setProfileComplete(true);
      toast({
        title: "Profile saved",
        description: "Your profile has been updated successfully",
      });

      // Redirect to dashboard if this was first-time onboarding
      if (!profileComplete) {
        router.push("/");
      }
    } catch (err: any) {
      console.error("Save profile error:", err);
      setError(err.message || "Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (dealershipCode) {
      navigator.clipboard.writeText(dealershipCode);
      toast({
        title: "Copied!",
        description: "Dealership code copied to clipboard",
      });
    }
  };

  const handleAddDomain = () => {
    const normalizedDomain = newDomain.trim().toLowerCase().replace(/^@/, "");
    if (!normalizedDomain) return;

    if (allowedDomains.includes(normalizedDomain)) {
      toast({
        title: "Domain already exists",
        variant: "destructive",
      });
      return;
    }

    setAllowedDomains([...allowedDomains, normalizedDomain]);
    setNewDomain("");
  };

  const handleRemoveDomain = (domain: string) => {
    setAllowedDomains(allowedDomains.filter((d) => d !== domain));
  };

  const handleSaveDomains = async () => {
    setSavingDomains(true);
    try {
      const { error } = await supabase
        .from("dealerships")
        .update({ allowed_email_domains: allowedDomains })
        .eq("id", activeDealershipId);

      if (error) {
        console.error("Supabase error:", error);
        throw new Error(`Failed to save domains: ${error.message}`);
      }

      setLastSaved(new Date());
      toast({
        title: "Domains saved",
        description: "Allowed email domains updated successfully",
      });
    } catch (err: any) {
      console.error("Save domains error:", err);
      toast({
        title: "Error",
        description: err.message || "Failed to save domains",
        variant: "destructive",
      });
    } finally {
      setSavingDomains(false);
    }
  };

  const getInitials = () => {
    if (profileData.first_name && profileData.last_name) {
      return `${profileData.first_name[0]}${profileData.last_name[0]}`.toUpperCase();
    }
    return "U";
  };

  const getRoleDisplayName = (role: string) => {
    const roleMap: Record<string, string> = {
      owner: "Owner",
      manager: "Manager",
      sales: "Sales",
      finance: "Finance",
    };
    return roleMap[role] || role;
  };

  if (loadingProfile) {
    return (
      <main className="flex-1 overflow-y-auto bg-background">
        <div className="mx-auto max-w-5xl space-y-6 p-8">
          <Card>
            <CardContent className="p-8">
              <p className="text-center text-muted-foreground">Loading profile...</p>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto bg-background">
      <div className="mx-auto max-w-5xl space-y-6 p-8">
        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList>
            <TabsTrigger value="profile" className="gap-2">
              <User className="h-4 w-4" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="dealership" className="gap-2">
              <Building2 className="h-4 w-4" />
              Dealership
            </TabsTrigger>
            <TabsTrigger value="team" className="gap-2">
              <Users className="h-4 w-4" />
              Team
            </TabsTrigger>
            <TabsTrigger value="integrations" className="gap-2">
              <Plug className="h-4 w-4" />
              Integrations
            </TabsTrigger>
            <TabsTrigger value="preferences" className="gap-2">
              <SettingsIcon className="h-4 w-4" />
              Preferences
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Profile Settings</CardTitle>
                <CardDescription>
                  {!profileComplete 
                    ? "Complete your profile to access the platform" 
                    : "Manage your personal information and account details"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {!profileComplete && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Please complete all required fields before accessing other features.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex items-center gap-6">
                  <Avatar className="h-24 w-24">
                    <AvatarFallback className="bg-primary/10 text-2xl text-primary">
                      {getInitials()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                      {profileData.first_name && profileData.last_name
                        ? `${profileData.first_name} ${profileData.last_name}`
                        : "Complete your profile"}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input 
                      id="firstName" 
                      value={profileData.first_name}
                      onChange={(e) => handleProfileChange("first_name", e.target.value)}
                      placeholder="John"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input 
                      id="lastName" 
                      value={profileData.last_name}
                      onChange={(e) => handleProfileChange("last_name", e.target.value)}
                      placeholder="Doe"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={userEmail}
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      Email is set from your account and cannot be changed here
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone *</Label>
                    <Input 
                      id="phone" 
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) => handleProfileChange("phone", e.target.value)}
                      placeholder="(555) 123-4567"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Input 
                      id="role" 
                      value={getRoleDisplayName(activeRole || "")} 
                      disabled 
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      Role is assigned by dealership ownership and cannot be changed
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">Department *</Label>
                    <Input 
                      id="department" 
                      value={profileData.department}
                      onChange={(e) => handleProfileChange("department", e.target.value)}
                      placeholder="Sales"
                      required
                    />
                  </div>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <Button 
                  className="gap-2" 
                  onClick={handleSaveProfile}
                  disabled={loading}
                >
                  <Save className="h-4 w-4" />
                  {loading ? "Saving..." : "Save Changes"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Dealership Profile Tab */}
          <TabsContent value="dealership">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Dealership Profile</CardTitle>
                    <CardDescription>
                      Manage your public dealership profile visible to consumers
                    </CardDescription>
                  </div>
                  {(activeRole === 'owner' || activeRole === 'manager') && (
                    <Button asChild>
                      <Link href="/dealer/onboarding/dealership-profile">
                        Edit Profile
                      </Link>
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {(activeRole !== 'owner' && activeRole !== 'manager') && (
                  <p className="text-sm text-muted-foreground">
                    Only owners and managers can edit the dealership profile.
                  </p>
                )}
                {(activeRole === 'owner' || activeRole === 'manager') && (
                  <p className="text-sm text-muted-foreground">
                    Click "Edit Profile" to update your dealership's public marketplace information including logo, description, contact details, and location.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Team Tab */}
          <TabsContent value="team">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Team Members</CardTitle>
                    <CardDescription>
                      Manage your team and their permissions
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {dealershipCode && (
                  <div className="mb-6 rounded-lg border border-primary/20 bg-primary/5 p-4">
                    <Label className="text-sm font-medium">
                      Dealership Invite Code
                    </Label>
                    <div className="mt-2 flex items-center gap-2">
                      <code className="flex-1 rounded bg-background px-3 py-2 font-mono text-lg font-semibold tracking-wider">
                        {dealershipCode}
                      </code>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={copyToClipboard}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Share this code with new team members to join{" "}
                      {dealershipName}
                    </p>
                  </div>
                )}

                {/* Allowed Email Domains (Owner Only) */}
                {activeRole === "owner" && (
                  <div className="mb-6 rounded-lg border border-border p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <Label className="text-sm font-medium">
                          Allowed Email Domains
                        </Label>
                        <p className="text-xs text-muted-foreground mt-1">
                          Only emails from these domains can join your dealership
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <Input
                          placeholder="example.com"
                          value={newDomain}
                          onChange={(e) => setNewDomain(e.target.value)}
                          onKeyPress={(e) => e.key === "Enter" && handleAddDomain()}
                        />
                        <Button onClick={handleAddDomain} variant="outline">
                          Add
                        </Button>
                      </div>

                      {allowedDomains.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {allowedDomains.map((domain) => (
                            <Badge key={domain} variant="secondary" className="gap-2">
                              @{domain}
                              <button
                                onClick={() => handleRemoveDomain(domain)}
                                className="ml-1 hover:text-destructive"
                              >
                                ×
                              </button>
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          No domains configured. All email domains are allowed.
                        </p>
                      )}

                      <Button 
                        onClick={handleSaveDomains} 
                        disabled={savingDomains}
                        className="w-full"
                      >
                        {savingDomains ? "Saving..." : "Save Domains"}
                      </Button>

                      {lastSaved && (
                        <p className="text-xs text-muted-foreground text-center">
                          Last saved {new Date().getTime() - lastSaved.getTime() < 5000 ? "just now" : "recently"}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Team Members List */}
                {loadingTeam ? (
                  <p className="text-center text-muted-foreground py-8">Loading team members...</p>
                ) : teamMembers.length === 0 ? (
                  <div className="text-center py-12 border border-dashed rounded-lg">
                    <Users className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                    <p className="text-muted-foreground">No team members yet</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Share the invite code above to add team members
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {teamMembers.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between rounded-lg border border-border p-4"
                      >
                        <div className="flex items-center gap-4">
                          <Avatar>
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {member.first_name && member.last_name
                                ? `${member.first_name[0]}${member.last_name[0]}`
                                : "U"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">
                              {member.first_name && member.last_name
                                ? `${member.first_name} ${member.last_name}`
                                : "Incomplete Profile"}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {member.email}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge variant="secondary">
                            {getRoleDisplayName(member.role)}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={
                              member.status === "active"
                                ? "bg-green-500/10 text-green-600 border-green-500/20"
                                : "bg-gray-500/10 text-gray-600 border-gray-500/20"
                            }
                          >
                            {member.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Integrations Tab */}
          <TabsContent value="integrations">
            <Card>
              <CardHeader>
                <CardTitle>Integrations</CardTitle>
                <CardDescription>
                  Connect third-party services to enhance your workflow
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      name: "Google Calendar",
                      description: "Sync appointments with Google Calendar",
                      connected: true,
                    },
                    {
                      name: "Salesforce",
                      description: "Import and export customer data",
                      connected: false,
                    },
                    {
                      name: "Stripe",
                      description: "Process payments and manage subscriptions",
                      connected: true,
                    },
                    {
                      name: "Slack",
                      description: "Receive notifications in Slack",
                      connected: false,
                    },
                  ].map((integration, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-lg border border-border p-4"
                    >
                      <div className="space-y-1">
                        <p className="font-medium">{integration.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {integration.description}
                        </p>
                      </div>
                      {integration.connected ? (
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className="bg-green-500/10 text-green-600 border-green-500/20"
                          >
                            Connected
                          </Badge>
                          <Button variant="outline" size="sm">
                            Disconnect
                          </Button>
                        </div>
                      ) : (
                        <Button size="sm">Connect</Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences">
            <Card>
              <CardHeader>
                <CardTitle>Preferences</CardTitle>
                <CardDescription>
                  Customize your experience and notification settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="font-medium">Notifications</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label htmlFor="email-notifications">
                          Email Notifications
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Receive email updates about your activity
                        </p>
                      </div>
                      <Switch
                        id="email-notifications"
                        checked={emailNotifications}
                        onCheckedChange={setEmailNotifications}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label htmlFor="push-notifications">
                          Push Notifications
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Receive push notifications on your devices
                        </p>
                      </div>
                      <Switch
                        id="push-notifications"
                        checked={pushNotifications}
                        onCheckedChange={setPushNotifications}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-medium">Display</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label htmlFor="compact-mode">Compact Mode</Label>
                        <p className="text-sm text-muted-foreground">
                          Show more content in less space
                        </p>
                      </div>
                      <Switch id="compact-mode" />
                    </div>
                  </div>
                </div>

                <Button className="gap-2">
                  <Save className="h-4 w-4" />
                  Save Preferences
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
