"use client";

import { useState, useEffect } from "react";
import { Loader2, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createListing } from "@/lib/inventory/create-listing";
import { updateListing } from "@/lib/inventory/update-listing";
import { decodeVIN } from "@/lib/vin/decode-vin";
import { useToast } from "@/components/ui/use-toast";
import { useDealerContext } from "@/lib/auth/dealer-context";

type AddVehicleDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  editingListing?: any;
};

export function AddVehicleDialog({
  open,
  onOpenChange,
  onSuccess,
  editingListing,
}: AddVehicleDialogProps) {
  const { toast } = useToast();
  const { activeDealershipId } = useDealerContext();
  const [vin, setVin] = useState("");
  const [isDecoding, setIsDecoding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const isEditMode = !!editingListing;

  const [formData, setFormData] = useState({
    year: "",
    make: "",
    model: "",
    trim: "",
    body_style: "",
    fuel_type: "",
    engine: "",
    transmission: "",
    drivetrain: "",
    title: "",
    description: "",
    stock_number: "",
    price: "",
    mileage: "",
    exterior_color: "",
    interior_color: "",
    doors: "",
    seats: "",
  });

  // Populate form when editing
  useEffect(() => {
    if (editingListing) {
      setVin(editingListing.vin || "");
      setFormData({
        year: editingListing.year?.toString() || "",
        make: editingListing.make || "",
        model: editingListing.model || "",
        trim: editingListing.trim || "",
        body_style: editingListing.body_style || "",
        fuel_type: editingListing.fuel_type || "",
        engine: editingListing.engine || "",
        transmission: editingListing.transmission || "",
        drivetrain: editingListing.drivetrain || "",
        title: editingListing.title || "",
        description: editingListing.description || "",
        stock_number: editingListing.stock_number || "",
        price: editingListing.price?.toString() || "",
        mileage: editingListing.mileage?.toString() || "",
        exterior_color: editingListing.exterior_color || "",
        interior_color: editingListing.interior_color || "",
        doors: editingListing.doors?.toString() || "",
        seats: editingListing.seats?.toString() || "",
      });
    }
  }, [editingListing]);

  const handleDecodeVin = async () => {
    if (vin.length !== 17) {
      toast({
        variant: "destructive",
        title: "Invalid VIN",
        description: "VIN must be exactly 17 characters",
      });
      return;
    }

    setIsDecoding(true);
    try {
      const decoded = await decodeVIN(vin);

      // Populate form with decoded data
      setFormData({
        year: decoded.year?.toString() || "",
        make: decoded.make || "",
        model: decoded.model || "",
        trim: decoded.trim || "",
        body_style: decoded.body_style || "",
        fuel_type: decoded.fuel_type || "",
        engine: decoded.engine_description || decoded.engine || "",
        transmission: decoded.transmission || "",
        drivetrain: decoded.drivetrain || "",
        title: decoded.year && decoded.make && decoded.model
          ? `${decoded.year} ${decoded.make} ${decoded.model}`
          : "",
        description: "",
        stock_number: "",
        price: "",
        mileage: "",
        exterior_color: "",
        interior_color: "",
        doors: "",
        seats: "",
      });

      toast({
        title: "VIN Decoded",
        description: "Vehicle information has been populated",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Decode Failed",
        description: error.message || "Failed to decode VIN",
      });
    } finally {
      setIsDecoding(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (isEditMode) {
        // Update existing listing
        const result = await updateListing({
          id: editingListing.id,
          year: formData.year ? parseInt(formData.year) : undefined,
          make: formData.make || undefined,
          model: formData.model || undefined,
          trim: formData.trim || undefined,
          body_style: formData.body_style || undefined,
          fuel_type: formData.fuel_type || undefined,
          engine: formData.engine || undefined,
          transmission: formData.transmission || undefined,
          drivetrain: formData.drivetrain || undefined,
          title: formData.title || undefined,
          description: formData.description || undefined,
          stock_number: formData.stock_number || undefined,
          price: formData.price ? parseInt(formData.price) : null,
          mileage: formData.mileage ? parseInt(formData.mileage) : null,
          exterior_color: formData.exterior_color || undefined,
          interior_color: formData.interior_color || undefined,
          doors: formData.doors ? parseInt(formData.doors) : undefined,
          seats: formData.seats ? parseInt(formData.seats) : undefined,
        });

        console.log("Update result:", result);

        // Show success state
        setIsSuccess(true);

        toast({
          title: "Success",
          description: "Listing updated successfully",
        });

        // Keep success state visible for 1.5 seconds, then close
        setTimeout(() => {
          onSuccess();
          onOpenChange(false);
          handleReset();
          setIsSuccess(false);
        }, 1500);
      } else {
        // Create new listing
        if (!activeDealershipId) {
          throw new Error("No active dealership");
        }

        await createListing({
          seller_type: "dealer",
          dealership_id: activeDealershipId,
          vin: vin.toUpperCase().trim(),
          year: formData.year ? parseInt(formData.year) : undefined,
          make: formData.make || undefined,
          model: formData.model || undefined,
          trim: formData.trim || undefined,
          body_style: formData.body_style || undefined,
          fuel_type: formData.fuel_type || undefined,
          engine: formData.engine || undefined,
          transmission: formData.transmission || undefined,
          drivetrain: formData.drivetrain || undefined,
          title: formData.title || undefined,
          description: formData.description || undefined,
          stock_number: formData.stock_number || undefined,
          price: formData.price ? parseInt(formData.price) : undefined,
          exterior_color: formData.exterior_color || undefined,
          interior_color: formData.interior_color || undefined,
          doors: formData.doors ? parseInt(formData.doors) : undefined,
          seats: formData.seats ? parseInt(formData.seats) : undefined,
          mileage: formData.mileage ? parseInt(formData.mileage) : undefined,
          status: "draft",
        });

        toast({
          title: "Success",
          description: "Vehicle added to inventory",
        });
      }

      if (!isEditMode) {
        onSuccess();
        onOpenChange(false);
        handleReset();
      }
    } catch (error: any) {
      console.error("Update/Create error:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || `Failed to ${isEditMode ? "update" : "add"} vehicle`,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setVin("");
    setFormData({
      year: "",
      make: "",
      model: "",
      trim: "",
      body_style: "",
      fuel_type: "",
      engine: "",
      transmission: "",
      drivetrain: "",
      title: "",
      description: "",
      stock_number: "",
      price: "",
      mileage: "",
      exterior_color: "",
      interior_color: "",
      doors: "",
      seats: "",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? "Edit Listing" : "Add Vehicle to Inventory"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <Label htmlFor="vin">VIN</Label>
              <div className="flex gap-2">
                <Input
                  id="vin"
                  value={vin}
                  onChange={(e) => setVin(e.target.value)}
                  placeholder="1HGBH41JXMN109186"
                  maxLength={17}
                  required
                  disabled={isEditMode}
                />
                {!isEditMode && (
                  <Button
                    type="button"
                    onClick={handleDecodeVin}
                    disabled={vin.length !== 17 || isDecoding}
                  >
                    {isDecoding ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Decoding...
                      </>
                    ) : (
                      "Decode"
                    )}
                  </Button>
                )}
              </div>
              {isEditMode && (
                <p className="text-sm text-muted-foreground mt-1">
                  VIN cannot be changed
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="year">Year</Label>
                <Input
                  id="year"
                  value={formData.year}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, year: e.target.value }))
                  }
                  placeholder="2024"
                />
              </div>

              <div>
                <Label htmlFor="make">Make</Label>
                <Input
                  id="make"
                  value={formData.make}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, make: e.target.value }))
                  }
                  placeholder="Toyota"
                />
              </div>

              <div>
                <Label htmlFor="model">Model</Label>
                <Input
                  id="model"
                  value={formData.model}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, model: e.target.value }))
                  }
                  placeholder="Camry"
                />
              </div>

              <div>
                <Label htmlFor="trim">Trim</Label>
                <Input
                  id="trim"
                  value={formData.trim}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, trim: e.target.value }))
                  }
                  placeholder="XLE"
                />
              </div>

              <div>
                <Label htmlFor="body_style">Body Style</Label>
                <Input
                  id="body_style"
                  value={formData.body_style}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      body_style: e.target.value,
                    }))
                  }
                  placeholder="Sedan"
                />
              </div>

              <div>
                <Label htmlFor="fuel_type">Fuel Type</Label>
                <Input
                  id="fuel_type"
                  value={formData.fuel_type}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      fuel_type: e.target.value,
                    }))
                  }
                  placeholder="Gasoline"
                />
              </div>

              <div>
                <Label htmlFor="engine">Engine</Label>
                <Input
                  id="engine"
                  value={formData.engine}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, engine: e.target.value }))
                  }
                  placeholder="2.5L I4"
                />
              </div>

              <div>
                <Label htmlFor="transmission">Transmission</Label>
                <Input
                  id="transmission"
                  value={formData.transmission}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      transmission: e.target.value,
                    }))
                  }
                  placeholder="Automatic"
                />
              </div>

              <div>
                <Label htmlFor="drivetrain">Drivetrain</Label>
                <Input
                  id="drivetrain"
                  value={formData.drivetrain}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      drivetrain: e.target.value,
                    }))
                  }
                  placeholder="FWD"
                />
              </div>

              <div>
                <Label htmlFor="stock_number">Stock Number</Label>
                <Input
                  id="stock_number"
                  value={formData.stock_number}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      stock_number: e.target.value,
                    }))
                  }
                  placeholder="A12345"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="title">Listing Title (Optional)</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="2024 Toyota Camry XLE"
              />
            </div>

            <div>
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Add any additional details..."
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="price">Price (Optional)</Label>
              <Input
                id="price"
                type="number"
                value={formData.price}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, price: e.target.value }))
                }
                placeholder="25000"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Price in dollars. Required to publish listing.
              </p>
            </div>

            <div>
              <Label htmlFor="mileage">Mileage (Optional)</Label>
              <Input
                id="mileage"
                type="number"
                value={formData.mileage}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, mileage: e.target.value }))
                }
                placeholder="50000"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="exterior_color">Exterior Color</Label>
                <Input
                  id="exterior_color"
                  value={formData.exterior_color}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, exterior_color: e.target.value }))
                  }
                  placeholder="Black"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Required to publish
                </p>
              </div>

              <div>
                <Label htmlFor="interior_color">Interior Color</Label>
                <Input
                  id="interior_color"
                  value={formData.interior_color}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, interior_color: e.target.value }))
                  }
                  placeholder="Gray"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Required to publish
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="doors">Doors</Label>
                <Input
                  id="doors"
                  type="number"
                  value={formData.doors}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, doors: e.target.value }))
                  }
                  placeholder="4"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Required to publish
                </p>
              </div>

              <div>
                <Label htmlFor="seats">Seats</Label>
                <Input
                  id="seats"
                  type="number"
                  value={formData.seats}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, seats: e.target.value }))
                  }
                  placeholder="5"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Required to publish
                </p>
              </div>
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || isSuccess}
              className={
                isSuccess
                  ? "bg-green-600 hover:bg-green-600 transition-all duration-300"
                  : ""
              }
            >
              {isSuccess ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Updated
                </>
              ) : isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditMode ? "Updating..." : "Adding..."}
                </>
              ) : (
                isEditMode ? "Update Listing" : "Add Vehicle"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
