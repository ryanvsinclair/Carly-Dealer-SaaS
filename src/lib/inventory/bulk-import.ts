import { createClient } from "@/lib/supabase/client";
import { decodeVIN } from "@/lib/vin/decode-vin";
import { ParsedRow } from "./parse-bulk-upload";

export type ImportResult = {
  success: boolean;
  rowNumber: number;
  error?: string;
  listing_id?: string;
};

export async function bulkImportListings(
  rows: ParsedRow[],
  dealership_id: string
): Promise<{
  results: ImportResult[];
  totalRows: number;
  successfulRows: number;
  failedRows: number;
}> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Authentication required");
  }

  const results: ImportResult[] = [];
  let successfulRows = 0;
  let failedRows = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNumber = i + 2; // +2 because header is row 1, and we're 0-indexed

    try {
      // Validate VIN
      if (!row.vin) {
        throw new Error("VIN is required");
      }

      if (row.vin.length !== 17) {
        throw new Error("VIN must be 17 characters");
      }

      // Attempt VIN decode to enrich data
      let enrichedData = { ...row };
      try {
        const decoded = await decodeVIN(row.vin);
        // Manual values override decoded values
        enrichedData = {
          year: row.year || decoded.year,
          make: row.make || decoded.make,
          model: row.model || decoded.model,
          trim: row.trim || decoded.trim,
          body_style: row.body_style || decoded.body_style,
          fuel_type: row.fuel_type || decoded.fuel_type,
          engine: row.engine || decoded.engine,
          engine_description: decoded.engine_description,
          transmission: row.transmission || decoded.transmission,
          drivetrain: row.drivetrain || decoded.drivetrain,
          vin: row.vin,
          stock_number: row.stock_number,
          price: row.price,
          mileage: row.mileage,
          status: row.status || "draft",
          title: row.title,
          description: row.description,
        };
      } catch (decodeError) {
        // VIN decode failure does not block import
        console.warn(`VIN decode failed for row ${rowNumber}:`, decodeError);
      }

      // Insert into database
      // ENFORCE: Dealer listings must have dealership_id set and owner_user_id NULL
      const { data, error } = await supabase
        .from("listings")
        .insert({
          seller_type: "dealer",
          dealership_id: dealership_id, // MUST be set for dealer listings
          dealer_id: dealership_id, // ENFORCE: Set dealer_id for dealer listings
          owner_user_id: null, // MUST be NULL for dealer listings
          created_by_user_id: user.id,
          vin: enrichedData.vin,
          year: enrichedData.year,
          make: enrichedData.make,
          model: enrichedData.model,
          trim: enrichedData.trim,
          body_style: enrichedData.body_style,
          fuel_type: enrichedData.fuel_type,
          engine: enrichedData.engine,
          engine_description: enrichedData.engine_description,
          transmission: enrichedData.transmission,
          drivetrain: enrichedData.drivetrain,
          stock_number: enrichedData.stock_number || null,
          title: enrichedData.title,
          description: enrichedData.description,
          status: enrichedData.status || "draft",
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      results.push({
        success: true,
        rowNumber,
        listing_id: data.id,
      });
      successfulRows++;
    } catch (error: any) {
      results.push({
        success: false,
        rowNumber,
        error: error.message || "Unknown error",
      });
      failedRows++;
    }
  }

  return {
    results,
    totalRows: rows.length,
    successfulRows,
    failedRows,
  };
}

export function generateErrorReport(results: ImportResult[]): string {
  const failedRows = results.filter((r) => !r.success);

  if (failedRows.length === 0) {
    return "";
  }

  let csv = "Row Number,Error\n";

  failedRows.forEach((row) => {
    csv += `${row.rowNumber},"${row.error?.replace(/"/g, '""')}"\n`;
  });

  return csv;
}
