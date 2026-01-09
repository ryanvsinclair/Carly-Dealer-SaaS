"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Eye,
  Edit,
  Share2,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGlobalDealerGuard } from "@/lib/auth/use-global-dealer-guard";

interface Deal {
  id: number;
  customer: string;
  vehicle: string;
  dealValue: number;
  status: "pending" | "approved" | "closed" | "cancelled";
  salesperson: string;
  startDate: string;
  closeDate?: string;
  progress: number;
}

const deals: Deal[] = [
  {
    id: 1001,
    customer: "James Wilson",
    vehicle: "2023 Mercedes C-Class",
    dealValue: 48900,
    status: "pending",
    salesperson: "Sarah Mitchell",
    startDate: "2024-01-15",
    progress: 75,
  },
  {
    id: 1002,
    customer: "Lisa Anderson",
    vehicle: "2024 BMW X5",
    dealValue: 68500,
    status: "approved",
    salesperson: "Michael Roberts",
    startDate: "2024-01-12",
    progress: 90,
  },
  {
    id: 1003,
    customer: "Mike Brown",
    vehicle: "2023 Toyota Camry",
    dealValue: 32500,
    status: "closed",
    salesperson: "Emma Davis",
    startDate: "2024-01-08",
    closeDate: "2024-01-18",
    progress: 100,
  },
  {
    id: 1004,
    customer: "Emily Davis",
    vehicle: "2024 Honda Accord",
    dealValue: 35200,
    status: "pending",
    salesperson: "John Smith",
    startDate: "2024-01-20",
    progress: 45,
  },
  {
    id: 1005,
    customer: "David Martinez",
    vehicle: "2024 Ford F-150",
    dealValue: 52000,
    status: "closed",
    salesperson: "Sarah Mitchell",
    startDate: "2024-01-05",
    closeDate: "2024-01-16",
    progress: 100,
  },
  {
    id: 1006,
    customer: "Rachel Green",
    vehicle: "2023 Audi A4",
    dealValue: 42000,
    status: "cancelled",
    salesperson: "Michael Roberts",
    startDate: "2024-01-14",
    progress: 30,
  },
];

export function DealsContent() {
  useGlobalDealerGuard();
  const [expandedRow, setExpandedRow] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<string>("date");

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "approved":
        return <CheckCircle2 className="h-4 w-4" />;
      case "closed":
        return <CheckCircle2 className="h-4 w-4" />;
      case "cancelled":
        return <XCircle className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-amber-500/10 text-amber-600 border-amber-500/20";
      case "approved":
        return "bg-blue-500/10 text-blue-600 border-blue-500/20";
      case "closed":
        return "bg-green-500/10 text-green-600 border-green-500/20";
      case "cancelled":
        return "bg-red-500/10 text-red-600 border-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-600 border-gray-500/20";
    }
  };

  return (
    <main className="flex-1 overflow-y-auto bg-background">
      <div className="mx-auto max-w-7xl space-y-6 p-8">
        {/* Filters */}
        <div className="flex items-center gap-3">
          <Select defaultValue="all">
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>

          <Select defaultValue="all">
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Salesperson" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Salespeople</SelectItem>
              <SelectItem value="sarah">Sarah Mitchell</SelectItem>
              <SelectItem value="michael">Michael Roberts</SelectItem>
              <SelectItem value="emma">Emma Davis</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">Date</SelectItem>
              <SelectItem value="value">Deal Value</SelectItem>
              <SelectItem value="customer">Customer</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Deals Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12"></TableHead>
                  <TableHead>Deal ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Deal Value</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Salesperson</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {deals.map((deal) => (
                  <>
                    <TableRow
                      key={deal.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() =>
                        setExpandedRow(
                          expandedRow === deal.id ? null : deal.id
                        )
                      }
                    >
                      <TableCell>
                        {expandedRow === deal.id ? (
                          <ChevronUp className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        )}
                      </TableCell>
                      <TableCell className="font-medium monospace">
                        #{deal.id}
                      </TableCell>
                      <TableCell className="font-medium">
                        {deal.customer}
                      </TableCell>
                      <TableCell>{deal.vehicle}</TableCell>
                      <TableCell className="font-semibold">
                        ${deal.dealValue.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`gap-1 ${getStatusColor(deal.status)}`}
                        >
                          {getStatusIcon(deal.status)}
                          {deal.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{deal.salesperson}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(deal.startDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Deal
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <FileText className="mr-2 h-4 w-4" />
                              Export
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Share2 className="mr-2 h-4 w-4" />
                              Share Link
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>

                    {/* Expanded Row */}
                    {expandedRow === deal.id && (
                      <TableRow>
                        <TableCell colSpan={9} className="bg-muted/30">
                          <div className="space-y-4 p-4">
                            <div className="grid gap-4 md:grid-cols-3">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                  Progress
                                </p>
                                <div className="mt-2 flex items-center gap-2">
                                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                                    <div
                                      className="h-full bg-primary transition-all"
                                      style={{ width: `${deal.progress}%` }}
                                    />
                                  </div>
                                  <span className="text-sm font-medium">
                                    {deal.progress}%
                                  </span>
                                </div>
                              </div>

                              <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                  Contact Information
                                </p>
                                <p className="mt-2 text-sm">
                                  customer@email.com
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  (555) 123-4567
                                </p>
                              </div>

                              {deal.closeDate && (
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground">
                                    Close Date
                                  </p>
                                  <p className="mt-2 text-sm">
                                    {new Date(deal.closeDate).toLocaleDateString()}
                                  </p>
                                </div>
                              )}
                            </div>

                            <div className="flex gap-2">
                              <Button size="sm" variant="outline">
                                View Full Details
                              </Button>
                              <Button size="sm" variant="outline">
                                Generate Report
                              </Button>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
