export type VINDecodedData = {
  vin: string;
  year?: number;
  make?: string;
  model?: string;
  trim?: string;
  body_style?: string;
  fuel_type?: string;
  engine?: string;
  engine_description?: string;
  transmission?: string;
  drivetrain?: string;
};

export async function decodeVIN(vin: string): Promise<VINDecodedData> {
  // Validate VIN length
  if (!vin || vin.length !== 17) {
    throw new Error("VIN must be exactly 17 characters");
  }

  const cleanVIN = vin.toUpperCase().trim();

  try {
    const response = await fetch(
      `https://vpic.nhtsa.dot.gov/api/vehicles/decodevinvalues/${cleanVIN}?format=json`
    );

    if (!response.ok) {
      throw new Error("Failed to decode VIN");
    }

    const data = await response.json();

    if (!data.Results || data.Results.length === 0) {
      throw new Error("No data returned from VIN decoder");
    }

    const result = data.Results[0];

    // Log full decode payload for debugging
    console.log("VIN Decode Response:", {
      vin: cleanVIN,
      engineCylinders: result.EngineCylinders,
      engineModel: result.EngineModel,
      displacementL: result.DisplacementL,
      engineConfiguration: result.EngineConfiguration,
      fullResult: result
    });

    // Extract cylinder count
    const cylinderCount = result.EngineCylinders 
      ? parseInt(result.EngineCylinders) 
      : undefined;

    // Build normalized engine description
    let engineDescription = "";
    const displacement = result.DisplacementL;
    const configuration = result.EngineConfiguration;
    const engineModel = result.EngineModel;

    if (displacement || configuration || cylinderCount) {
      const parts: string[] = [];
      
      if (displacement) {
        parts.push(`${displacement}L`);
      }
      
      if (configuration) {
        parts.push(configuration);
      }
      
      if (cylinderCount) {
        parts.push(`(${cylinderCount} Cyl)`);
      }
      
      engineDescription = parts.join(" ");
    }

    // Map NHTSA fields to our schema
    return {
      vin: cleanVIN,
      year: result.ModelYear ? parseInt(result.ModelYear) : undefined,
      make: result.Make || undefined,
      model: result.Model || undefined,
      trim: result.Trim || undefined,
      body_style: result.BodyClass || undefined,
      fuel_type: result.FuelTypePrimary || undefined,
      engine: engineModel || cylinderCount?.toString() || undefined,
      engine_description: engineDescription || undefined,
      transmission: result.TransmissionStyle || undefined,
      drivetrain: result.DriveType || undefined,
    };
  } catch (error) {
    console.error("VIN decode error:", error);
    throw error;
  }
}
