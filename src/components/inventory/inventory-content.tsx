"use client";

import { useState, useEffect } from "react";
import {
  Car,
  Filter,
  Grid3x3,
  List,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDealerProfileCheck } from "@/lib/auth/use-dealer-profile-check";
import { useGlobalDealerGuard } from "@/lib/auth/use-global-dealer-guard";
import { useDealerContext } from "@/lib/auth/dealer-context";
import { getDealerInventory } from "@/lib/inventory/query-inventory";
import { AddVehicleDialog } from "./add-vehicle-dialog";
import { BulkUploadDialog } from "./bulk-upload-dialog";
import { ListingActionsDropdown } from "./listing-actions-dropdown";
import { ListingMediaManager } from "./listing-media-manager";
import { Plus, Upload, Image as ImageIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function InventoryContent() {
  useGlobalDealerGuard();
  useDealerProfileCheck();
  const { activeDealershipId } = useDealerContext();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedVehicles, setSelectedVehicles] = useState<string[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
  const [mediaDialogOpen, setMediaDialogOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<any>(null);
  const [editingListing, setEditingListing] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const loadInventory = async () => {
    if (!activeDealershipId) {
      console.log("No activeDealershipId available");
      return;
    }

    console.log("Loading inventory for:", activeDealershipId);
    setLoading(true);
    try {
      const data = await getDealerInventory(activeDealershipId);
      console.log("Loaded vehicles:", data);
      setVehicles(data || []);
    } catch (error) {
      console.error("Error loading inventory:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, [activeDealershipId]);

  const getStatusColor = (status: string) => {
    const normalizedStatus = status?.toLowerCase() || "draft";
    switch (normalizedStatus) {
      case "draft":
        return "bg-gray-500/10 text-gray-600 border-gray-500/20";
      case "active":
        return "bg-green-500/10 text-green-600 border-green-500/20";
      case "sold":
        return "bg-blue-500/10 text-blue-600 border-blue-500/20";
      case "archived":
        return "bg-slate-500/10 text-slate-600 border-slate-500/20";
      default:
        return "bg-gray-500/10 text-gray-600 border-gray-500/20";
    }
  };

  const getStatusLabel = (status: string) => {
    const normalizedStatus = status?.toLowerCase() || "draft";
    switch (normalizedStatus) {
      case "draft":
        return "Draft";
      case "active":
        return "Active";
      case "sold":
        return "Sold";
      case "archived":
        return "Archived";
      default:
        return status;
    }
  };

  const filteredVehicles = vehicles.filter((vehicle) => {
    if (statusFilter === "all") return true;
    return vehicle.status?.toLowerCase() === statusFilter.toLowerCase();
  });

  return (
    <main className="flex-1 overflow-y-auto bg-background">
      <div className="mx-auto max-w-7xl space-y-6 p-8">

        {/* Filters and Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button onClick={() => setAddDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Vehicle
            </Button>

            <Button variant="outline" onClick={() => setBulkUploadOpen(true)}>
              <Upload className="mr-2 h-4 w-4" />
              Bulk Upload
            </Button>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="sold">Sold</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>

            <Select defaultValue="all">
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Make" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Makes</SelectItem>
                <SelectItem value="honda">Honda</SelectItem>
                <SelectItem value="toyota">Toyota</SelectItem>
                <SelectItem value="tesla">Tesla</SelectItem>
                <SelectItem value="ford">Ford</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" />
              More Filters
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg border border-border">
              <Button
                variant={viewMode === "grid" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
              >
                <Grid3x3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Vehicle Grid */}
        {loading ? (
          <div className="text-center py-12 text-muted-foreground">
            Loading inventory...
          </div>
        ) : filteredVehicles.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            {statusFilter === "all" 
              ? "No vehicles in inventory. Add your first vehicle to get started."
              : `No ${statusFilter} vehicles found.`}
          </div>
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                : "space-y-4"
            }
          >
            {filteredVehicles.map((vehicle) => (
              <Card
                key={vehicle.id}
                className="group overflow-hidden transition-all hover:shadow-lg"
              >
                <div className="relative aspect-video overflow-hidden bg-muted">
                  {vehicle.image ? (
                    <img
                      src={vehicle.image}
                      alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Car className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute right-2 top-2">
                    <Badge className={getStatusColor(vehicle.status)} variant="outline">
                      {getStatusLabel(vehicle.status)}
                    </Badge>
                  </div>
                  
                  {/* Quick Actions on Hover */}
                  <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setSelectedListing(vehicle);
                        setMediaDialogOpen(true);
                      }}
                    >
                      <ImageIcon className="mr-2 h-4 w-4" />
                      Photos
                    </Button>
                  </div>
                </div>

                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h3 className="font-semibold leading-none">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                      </h3>
                      {vehicle.stock_number && (
                        <p className="text-sm text-muted-foreground">
                          Stock: {vehicle.stock_number}
                        </p>
                      )}
                      {vehicle.vin && (
                        <p className="text-sm text-muted-foreground monospace">
                          VIN: {vehicle.vin}
                        </p>
                      )}
                    </div>
                  <ListingActionsDropdown
                    listing={vehicle}
                    onPublishSuccess={loadInventory}
                    onArchiveSuccess={loadInventory}
                    onSoldSuccess={loadInventory}
                    onEditClick={() => {
                      setEditingListing(vehicle);
                      setAddDialogOpen(true);
                    }}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-semibold">
                      {vehicle.price ? `$${vehicle.price.toLocaleString()}` : (
                        <span className="text-amber-600 text-sm">Price required to publish</span>
                      )}
                    </p>
                    {vehicle.mileage && (
                      <p className="text-sm text-muted-foreground">
                        {vehicle.mileage.toLocaleString()} miles
                      </p>
                    )}
                  </div>
                  <Car className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
              </Card>
            ))}
          </div>
        )}

        <AddVehicleDialog
          open={addDialogOpen}
          onOpenChange={(open) => {
            setAddDialogOpen(open);
            if (!open) {
              setEditingListing(null);
            }
          }}
          onSuccess={loadInventory}
          editingListing={editingListing}
        />

        <BulkUploadDialog
          open={bulkUploadOpen}
          onOpenChange={setBulkUploadOpen}
          onSuccess={loadInventory}
        />

        <Dialog open={mediaDialogOpen} onOpenChange={setMediaDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                Manage Photos & Documents
                {selectedListing && (
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    {selectedListing.year} {selectedListing.make}{" "}
                    {selectedListing.model}
                  </span>
                )}
              </DialogTitle>
            </DialogHeader>
            {selectedListing && (
              <ListingMediaManager
                listing_id={selectedListing.id}
                dealership_id={selectedListing.dealership_id}
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </main>
  );
}
