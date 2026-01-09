"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useDealerContext } from "@/lib/auth/dealer-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function DealershipProfileSetup() {
  const router = useRouter();
  const supabase = createClient();
  const { activeDealershipId, activeRole } = useDealerContext();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [existingProfile, setExistingProfile] = useState(false);
  const [postalCodeError, setPostalCodeError] = useState("");
  const [isLookingUpPostalCode, setIsLookingUpPostalCode] = useState(false);
  const [postalCodeSuggestions, setPostalCodeSuggestions] = useState<
    Array<{ postal_code: string; city: string; province: string; country: string; latitude: number; longitude: number }>
  >([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);

  const [formData, setFormData] = useState({
    display_name: "",
    logo_url: "",
    cover_image_url: "",
    description: "",
    phone: "",
    email: "",
    website: "",
    address_line_1: "",
    city: "",
    province: "",
    postal_code: "",
    country: "Canada",
    latitude: null as number | null,
    longitude: null as number | null,
  });

  useEffect(() => {
    if (!activeDealershipId) {
      router.push("/login");
      return;
    }

    if (activeRole !== "owner" && activeRole !== "manager") {
      router.push("/");
      return;
    }

    loadProfile();
  }, [activeDealershipId, activeRole]);

  const loadProfile = async () => {
    if (!activeDealershipId) return;

    const { data, error } = await supabase
      .from("dealership_profiles")
      .select("*")
      .eq("dealership_id", activeDealershipId)
      .single();

    if (data) {
      setExistingProfile(true);
      setFormData({
        display_name: data.display_name || "",
        logo_url: data.logo_url || "",
        cover_image_url: data.cover_image_url || "",
        description: data.description || "",
        phone: data.phone || "",
        email: data.email || "",
        website: data.website || "",
        address_line_1: data.address_line_1 || "",
        city: data.city || "",
        province: data.province || "",
        postal_code: data.postal_code || "",
        country: data.country || "Canada",
        latitude: data.latitude || null,
        longitude: data.longitude || null,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Validate postal code lookup was successful
      if (formData.postal_code && !formData.latitude) {
        throw new Error("Please enter a valid postal code");
      }

      // Check if required fields are filled
      const isComplete = !!(
        formData.display_name &&
        formData.phone &&
        formData.email &&
        formData.address_line_1 &&
        formData.city &&
        formData.province
      );

      const payload = {
        dealership_id: activeDealershipId,
        display_name: formData.display_name,
        logo_url: formData.logo_url || null,
        cover_image_url: formData.cover_image_url || null,
        description: formData.description || null,
        phone: formData.phone || null,
        email: formData.email || null,
        website: formData.website || null,
        address_line_1: formData.address_line_1 || null,
        city: formData.city || null,
        province: formData.province || null,
        postal_code: formData.postal_code || null,
        country: formData.country || null,
        latitude: formData.latitude,
        longitude: formData.longitude,
        is_complete: isComplete,
        updated_at: new Date().toISOString(),
      };

      if (existingProfile) {
        const { error: updateError } = await supabase
          .from("dealership_profiles")
          .update(payload)
          .eq("dealership_id", activeDealershipId);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("dealership_profiles")
          .insert(payload);

        if (insertError) throw insertError;
      }

      router.push("/");
    } catch (error: any) {
      setError(error.message || "Failed to save profile");
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const fetchPostalCodeSuggestions = async (input: string) => {
    const normalized = input.trim().toUpperCase().replace(/\s/g, "");
    if (!normalized || normalized.length < 2) {
      setPostalCodeSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsLookingUpPostalCode(true);

    try {
      const { data, error } = await supabase
        .from("postal_codes")
        .select("postal_code, city, province, country, latitude, longitude")
        .ilike("postal_code", `${normalized}%`)
        .limit(8);

      if (error) throw error;

      setPostalCodeSuggestions(data || []);
      setShowSuggestions((data || []).length > 0);
    } catch (err: any) {
      console.error("Error fetching postal code suggestions:", err);
      setPostalCodeSuggestions([]);
      setShowSuggestions(false);
    } finally {
      setIsLookingUpPostalCode(false);
    }
  };

  const handlePostalCodeChange = (value: string) => {
    handleChange("postal_code", value);
    setPostalCodeError("");

    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    const timer = setTimeout(() => {
      fetchPostalCodeSuggestions(value);
    }, 300);

    setDebounceTimer(timer);
  };

  const handleSuggestionSelect = (suggestion: typeof postalCodeSuggestions[0]) => {
    const formatted = suggestion.postal_code.replace(/^(.{3})(.{3})$/, "$1 $2");
    
    setFormData((prev) => ({
      ...prev,
      postal_code: formatted,
      city: suggestion.city,
      province: suggestion.province,
      country: suggestion.country,
      latitude: suggestion.latitude,
      longitude: suggestion.longitude,
    }));

    setPostalCodeError("");
    setShowSuggestions(false);
    setPostalCodeSuggestions([]);
  };

  const handlePostalCodeBlur = () => {
    setTimeout(() => {
      setShowSuggestions(false);
    }, 200);

    if (formData.postal_code && !formData.latitude) {
      setPostalCodeError("Please select a postal code from the suggestions");
    }
  };

  const handlePostalCodeKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setShowSuggestions(false);
      setPostalCodeSuggestions([]);
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>
              {existingProfile ? "Edit Dealership Profile" : "Setup Your Dealership Profile"}
            </CardTitle>
            <CardDescription>
              This information will be visible to consumers on the marketplace when you list vehicles.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="display_name">Dealership Display Name *</Label>
                  <Input
                    id="display_name"
                    value={formData.display_name}
                    onChange={(e) => handleChange("display_name", e.target.value)}
                    placeholder="Premium Auto Sales"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    placeholder="Tell customers about your dealership..."
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="logo_url">Logo URL</Label>
                    <Input
                      id="logo_url"
                      type="url"
                      value={formData.logo_url}
                      onChange={(e) => handleChange("logo_url", e.target.value)}
                      placeholder="https://example.com/logo.png"
                    />
                  </div>

                  <div>
                    <Label htmlFor="cover_image_url">Cover Image URL</Label>
                    <Input
                      id="cover_image_url"
                      type="url"
                      value={formData.cover_image_url}
                      onChange={(e) => handleChange("cover_image_url", e.target.value)}
                      placeholder="https://example.com/cover.jpg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleChange("phone", e.target.value)}
                      placeholder="(555) 123-4567"
                    />
                  </div>

                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      placeholder="contact@dealership.com"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    type="url"
                    value={formData.website}
                    onChange={(e) => handleChange("website", e.target.value)}
                    placeholder="https://www.dealership.com"
                  />
                </div>

                <div>
                  <Label htmlFor="address_line_1">Address</Label>
                  <Input
                    id="address_line_1"
                    value={formData.address_line_1}
                    onChange={(e) => handleChange("address_line_1", e.target.value)}
                    placeholder="123 Main Street"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="relative">
                    <Label htmlFor="postal_code">Postal Code</Label>
                    <Input
                      id="postal_code"
                      value={formData.postal_code}
                      onChange={(e) => handlePostalCodeChange(e.target.value)}
                      onBlur={handlePostalCodeBlur}
                      onKeyDown={handlePostalCodeKeyDown}
                      placeholder="M5H 2N2"
                      disabled={isLookingUpPostalCode}
                      autoComplete="off"
                    />
                    {postalCodeError && (
                      <p className="text-xs text-red-500 mt-1">{postalCodeError}</p>
                    )}
                    {isLookingUpPostalCode && (
                      <p className="text-xs text-muted-foreground mt-1">Searching...</p>
                    )}
                    
                    {showSuggestions && postalCodeSuggestions.length > 0 && (
                      <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                        {postalCodeSuggestions.map((suggestion) => (
                          <button
                            key={suggestion.postal_code}
                            type="button"
                            onClick={() => handleSuggestionSelect(suggestion)}
                            className="w-full px-3 py-2 text-left hover:bg-gray-100 border-b border-gray-100 last:border-b-0 focus:bg-gray-100 focus:outline-none"
                          >
                            <div className="text-sm font-medium">
                              {suggestion.postal_code.replace(/^(.{3})(.{3})$/, "$1 $2")} — {suggestion.city}, {suggestion.province}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => handleChange("city", e.target.value)}
                      placeholder="Toronto"
                      disabled={!!formData.latitude}
                    />
                  </div>

                  <div>
                    <Label htmlFor="province">Province</Label>
                    <Input
                      id="province"
                      value={formData.province}
                      onChange={(e) => handleChange("province", e.target.value)}
                      placeholder="ON"
                      disabled={!!formData.latitude}
                    />
                  </div>
                </div>
              </div>

              {error && <p className="text-sm text-red-500">{error}</p>}

              <div className="flex justify-end space-x-4">
                {existingProfile && (
                  <Button type="button" variant="outline" onClick={() => router.push("/")}>
                    Cancel
                  </Button>
                )}
                <Button type="submit" disabled={loading}>
                  {loading ? "Saving..." : existingProfile ? "Update Profile" : "Complete Setup"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
