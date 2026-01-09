"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowDownRight,
  Package,
  Users,
  FileText,
  DollarSign,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDealerContext } from "@/lib/auth/dealer-context";
import { createClient } from "@/lib/supabase/client";
import { useGlobalDealerGuard } from "@/lib/auth/use-global-dealer-guard";

export function DashboardContent() {
  useGlobalDealerGuard();
  const { activeDealershipId, isLoading: contextLoading } = useDealerContext();
  const supabase = createClient();

  const [inventoryCount, setInventoryCount] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [soldCount, setSoldCount] = useState(0);
  const [activeLeadsCount, setActiveLeadsCount] = useState(0);
  const [dealsInProgressCount, setDealsInProgressCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeDealershipId || contextLoading) return;

    const fetchDashboardData = async () => {
      try {
        // Fetch total inventory count (draft + active)
        const { count: inventoryCount } = await supabase
          .from("listings")
          .select("*", { count: "exact", head: true })
          .eq("seller_type", "dealer")
          .eq("dealership_id", activeDealershipId)
          .in("status", ["draft", "active"]);

        setInventoryCount(inventoryCount || 0);

        // Fetch active listings count
        const { count: activeCount } = await supabase
          .from("listings")
          .select("*", { count: "exact", head: true })
          .eq("seller_type", "dealer")
          .eq("dealership_id", activeDealershipId)
          .eq("status", "active");

        // Fetch sold count
        const { count: soldCount } = await supabase
          .from("listings")
          .select("*", { count: "exact", head: true })
          .eq("seller_type", "dealer")
          .eq("dealership_id", activeDealershipId)
          .eq("status", "sold");

        setActiveCount(activeCount || 0);
        setSoldCount(soldCount || 0);

        // Fetch active leads count
        const { count: leadsCount } = await supabase
          .from("leads")
          .select("*", { count: "exact", head: true })
          .eq("dealership_id", activeDealershipId)
          .in("status", ["new", "contacted", "qualified"]);

        setActiveLeadsCount(leadsCount || 0);

        // Fetch deals in progress
        const { count: dealsCount } = await supabase
          .from("deals")
          .select("*", { count: "exact", head: true })
          .eq("dealership_id", activeDealershipId)
          .in("status", ["pending", "negotiation"]);

        setDealsInProgressCount(dealsCount || 0);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [activeDealershipId, contextLoading, supabase]);

  const metrics = [
    {
      title: "Total Inventory",
      value: loading ? "..." : inventoryCount.toString(),
      icon: Package,
      color: "text-blue-600",
    },
    {
      title: "Active Leads",
      value: loading ? "..." : activeLeadsCount.toString(),
      icon: Users,
      color: "text-purple-600",
    },
    {
      title: "Deals in Progress",
      value: loading ? "..." : dealsInProgressCount.toString(),
      icon: FileText,
      color: "text-amber-600",
    },
    {
      title: "Revenue This Month",
      value: "$0",
      icon: DollarSign,
      color: "text-green-600",
    },
  ];

  const recentActivity = [
    {
      title: "No recent activity",
      description: "Activity will appear here",
      time: "",
      type: "activity",
    },
  ];

  const upcomingAppointments = [
    {
      customer: "No appointments",
      vehicle: "Appointments will appear here",
      time: "",
      type: "None",
    },
  ];

  return (
    <main className="flex-1 overflow-y-auto bg-background">
      <div className="mx-auto max-w-7xl space-y-8 p-8">
        {/* Metrics Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <Card key={metric.title} className="transition-all hover:shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {metric.title}
                  </CardTitle>
                  <Icon className={`h-5 w-5 ${metric.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-semibold">{metric.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Two Column Layout */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Recent Activity</span>
                <Button variant="ghost" size="sm">
                  View All
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-4 rounded-lg border border-border p-4 transition-colors hover:bg-muted"
                  >
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <TrendingUp className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {activity.title}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {activity.description}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Appointments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Upcoming Appointments</span>
                <Button variant="ghost" size="sm">
                  View Calendar
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingAppointments.map((appointment, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-4 rounded-lg border border-border p-4 transition-colors hover:bg-muted"
                  >
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-secondary/10">
                      <Calendar className="h-5 w-5 text-secondary" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium leading-none">
                          {appointment.customer}
                        </p>
                        <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                          {appointment.type}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {appointment.vehicle}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {appointment.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats Bar */}
        <Card className="bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10">
          <CardContent className="p-6">
            <div className="grid gap-6 md:grid-cols-3">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Average Deal Size
                </p>
                <p className="text-2xl font-semibold">$0</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Conversion Rate
                </p>
                <p className="text-2xl font-semibold">0%</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Avg. Days to Close
                </p>
                <p className="text-2xl font-semibold">0 days</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
