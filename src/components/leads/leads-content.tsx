"use client";

import { useState } from "react";
import {
  MoreVertical,
  Mail,
  Phone,
  User,
  Calendar,
  DollarSign,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useGlobalDealerGuard } from "@/lib/auth/use-global-dealer-guard";

interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  vehicle: string;
  value: number;
  stage: string;
  priority: "high" | "medium" | "low";
  lastContact: string;
}

const leads: Lead[] = [
  {
    id: 1,
    name: "Sarah Johnson",
    email: "sarah.j@email.com",
    phone: "(555) 123-4567",
    vehicle: "2024 Honda CR-V",
    value: 32500,
    stage: "new",
    priority: "high",
    lastContact: "5 min ago",
  },
  {
    id: 2,
    name: "Michael Chen",
    email: "m.chen@email.com",
    phone: "(555) 234-5678",
    vehicle: "2023 Toyota Camry",
    value: 28900,
    stage: "new",
    priority: "medium",
    lastContact: "1 hour ago",
  },
  {
    id: 3,
    name: "Emma Wilson",
    email: "emma.w@email.com",
    phone: "(555) 345-6789",
    vehicle: "2024 Tesla Model 3",
    value: 45000,
    stage: "contacted",
    priority: "high",
    lastContact: "2 hours ago",
  },
  {
    id: 4,
    name: "David Martinez",
    email: "d.martinez@email.com",
    phone: "(555) 456-7890",
    vehicle: "2024 Ford F-150",
    value: 52000,
    stage: "contacted",
    priority: "medium",
    lastContact: "Yesterday",
  },
  {
    id: 5,
    name: "Lisa Anderson",
    email: "lisa.a@email.com",
    phone: "(555) 567-8901",
    vehicle: "2024 BMW X5",
    value: 68500,
    stage: "qualified",
    priority: "high",
    lastContact: "2 days ago",
  },
  {
    id: 6,
    name: "James Wilson",
    email: "j.wilson@email.com",
    phone: "(555) 678-9012",
    vehicle: "2023 Mercedes C-Class",
    value: 48900,
    stage: "proposal",
    priority: "high",
    lastContact: "3 days ago",
  },
];

const stages = [
  { id: "new", name: "New Leads", color: "bg-blue-500" },
  { id: "contacted", name: "Contacted", color: "bg-purple-500" },
  { id: "qualified", name: "Qualified", color: "bg-amber-500" },
  { id: "proposal", name: "Proposal Sent", color: "bg-green-500" },
];

export function LeadsContent() {
  useGlobalDealerGuard();
  const [draggedLead, setDraggedLead] = useState<Lead | null>(null);

  const getLeadsByStage = (stageId: string) => {
    return leads.filter((lead) => lead.stage === stageId);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500/10 text-red-600 border-red-500/20";
      case "medium":
        return "bg-amber-500/10 text-amber-600 border-amber-500/20";
      case "low":
        return "bg-blue-500/10 text-blue-600 border-blue-500/20";
      default:
        return "bg-gray-500/10 text-gray-600 border-gray-500/20";
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <main className="flex-1 overflow-x-auto overflow-y-auto bg-background">
      <div className="min-w-max p-8">
        <div className="flex gap-6">
          {stages.map((stage) => {
            const stageLeads = getLeadsByStage(stage.id);
            return (
              <div key={stage.id} className="w-80 flex-shrink-0">
                {/* Stage Header */}
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`h-3 w-3 rounded-full ${stage.color}`} />
                    <h3 className="font-semibold">{stage.name}</h3>
                    <Badge variant="secondary">{stageLeads.length}</Badge>
                  </div>
                </div>

                {/* Lead Cards */}
                <div className="space-y-3">
                  {stageLeads.map((lead) => (
                    <Card
                      key={lead.id}
                      className="cursor-move transition-all hover:shadow-lg"
                      draggable
                      onDragStart={() => setDraggedLead(lead)}
                      onDragEnd={() => setDraggedLead(null)}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback className="bg-primary/10 text-primary">
                                {getInitials(lead.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h4 className="font-semibold leading-none">
                                {lead.name}
                              </h4>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {lead.lastContact}
                              </p>
                            </div>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                              >
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>View Details</DropdownMenuItem>
                              <DropdownMenuItem>Edit Lead</DropdownMenuItem>
                              <DropdownMenuItem>Assign</DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive">
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-3">
                        <div className="flex items-center gap-2 text-sm">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">
                            {lead.vehicle}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                          <DollarSign className="h-4 w-4 text-muted-foreground" />
                          <span className="font-semibold">
                            ${lead.value.toLocaleString()}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                          >
                            <Mail className="mr-2 h-4 w-4" />
                            Email
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                          >
                            <Phone className="mr-2 h-4 w-4" />
                            Call
                          </Button>
                        </div>

                        <Badge
                          variant="outline"
                          className={getPriorityColor(lead.priority)}
                        >
                          {lead.priority} priority
                        </Badge>
                      </CardContent>
                    </Card>
                  ))}

                  {/* Add Lead Button */}
                  <Button
                    variant="outline"
                    className="w-full border-dashed"
                    size="sm"
                  >
                    + Add Lead
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
