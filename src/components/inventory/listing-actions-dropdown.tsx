"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import {
  publishListing,
  markListingAsSold,
  archiveListing,
  canPublishListing,
} from "@/lib/inventory/publish-listing";
import {
  MoreVertical,
  Send,
  CheckCircle,
  Archive,
  Edit,
} from "lucide-react";

type ListingActionsDropdownProps = {
  listing: any;
  onPublishSuccess?: () => void;
  onArchiveSuccess?: () => void;
  onSoldSuccess?: () => void;
  onUpdate?: () => void;
  onEditClick?: () => void;
};

export function ListingActionsDropdown({
  listing,
  onPublishSuccess,
  onArchiveSuccess,
  onSoldSuccess,
  onUpdate,
  onEditClick,
}: ListingActionsDropdownProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handlePublish = async () => {
    setIsLoading(true);
    try {
      // Pre-publish client-side validation for dealer listings
      if (listing.seller_type === "dealer") {
        if (!listing.dealership_id) {
          toast({
            title: "Cannot Publish",
            description: "Dealership context missing. This listing cannot be published.",
            variant: "destructive",
          });
          return;
        }

        const missingFields: string[] = [];
        if (!listing.exterior_color) missingFields.push("Exterior Color");
        if (!listing.interior_color) missingFields.push("Interior Color");
        if (!listing.doors || listing.doors <= 0) missingFields.push("Doors");
        if (!listing.seats || listing.seats <= 0) missingFields.push("Seats");
        if (!listing.price || listing.price <= 0) missingFields.push("Price");
        if (!listing.drivetrain) missingFields.push("Drivetrain");
        if (!listing.transmission) missingFields.push("Transmission");

        if (missingFields.length > 0) {
          toast({
            title: "Cannot Publish",
            description: `Missing required fields: ${missingFields.join(", ")}`,
            variant: "destructive",
          });
          return;
        }
      }

      const validation = await canPublishListing(listing.id);

      if (!validation.canPublish) {
        toast({
          title: "Cannot Publish",
          description: validation.errorMessage,
          variant: "destructive",
        });
        return;
      }

      const result = await publishListing(listing.id);

      if (result.success) {
        toast({
          title: "Published",
          description: "Listing is now active on marketplace",
        });
        onPublishSuccess?.();
        onUpdate?.();
      } else {
        console.error("Publish failure details:", {
          listing_id: listing.id,
          seller_type: listing.seller_type,
          dealer_id: listing.dealer_id,
          dealership_id: listing.dealership_id,
          error: result.error,
        });
        toast({
          title: "Publish Failed",
          description: result.error || "Failed to publish listing",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("Publish error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to publish listing",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsSold = async () => {
    setIsLoading(true);
    try {
      const result = await markListingAsSold(listing.id);

      if (result.success) {
        toast({
          title: "Marked as Sold",
          description: "Listing has been marked as sold",
        });
        onSoldSuccess?.();
        onUpdate?.();
      } else {
        toast({
          title: "Failed",
          description: result.error,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to mark as sold",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleArchive = async () => {
    setIsLoading(true);
    try {
      const result = await archiveListing(listing.id);

      if (result.success) {
        toast({
          title: "Archived",
          description: "Listing has been archived",
        });
        onArchiveSuccess?.();
        onUpdate?.();
      } else {
        toast({
          title: "Failed",
          description: result.error,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to archive",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const status = listing.status?.toLowerCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" disabled={isLoading}>
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {(status === "draft" || status === "active") && onEditClick && (
          <DropdownMenuItem onClick={onEditClick}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Listing
          </DropdownMenuItem>
        )}

        {(status === "draft" || status === "active") && <DropdownMenuSeparator />}

        {status === "draft" && (
          <>
            <DropdownMenuItem onClick={handlePublish}>
              <Send className="mr-2 h-4 w-4" />
              Publish to Marketplace
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}

        {status === "active" && (
          <>
            <DropdownMenuItem onClick={handleMarkAsSold}>
              <CheckCircle className="mr-2 h-4 w-4" />
              Mark as Sold
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleArchive}>
              <Archive className="mr-2 h-4 w-4" />
              Archive
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}

        {status === "sold" && (
          <>
            <DropdownMenuItem onClick={handleArchive}>
              <Archive className="mr-2 h-4 w-4" />
              Archive
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}


      </DropdownMenuContent>
    </DropdownMenu>
  );
}
