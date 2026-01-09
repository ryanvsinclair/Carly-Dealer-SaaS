import * as XLSX from "xlsx";

export type ParsedRow = {
  vin?: string;
  stock_number?: string;
  year?: number;
  make?: string;
  model?: string;
  trim?: string;
  price?: number;
  mileage?: number;
  status?: string;
  title?: string;
  description?: string;
  body_style?: string;
  fuel_type?: string;
  engine?: string;
  transmission?: string;
  drivetrain?: string;
};

export type ColumnMapping = {
  vin?: string;
  stock_number?: string;
  year?: string;
  make?: string;
  model?: string;
  trim?: string;
  price?: string;
  mileage?: string;
  status?: string;
  title?: string;
  description?: string;
  body_style?: string;
  fuel_type?: string;
  engine?: string;
  transmission?: string;
  drivetrain?: string;
};

export async function parseUploadedFile(file: File): Promise<{
  rows: any[];
  headers: string[];
  suggestedMapping: ColumnMapping;
}> {
  const fileBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(fileBuffer, { type: "array" });
  
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 }) as any[][];

  if (jsonData.length === 0) {
    throw new Error("File is empty");
  }

  const headers = jsonData[0] as string[];
  const rows = jsonData.slice(1);

  const suggestedMapping = detectColumnMapping(headers);

  return {
    rows,
    headers,
    suggestedMapping,
  };
}

function detectColumnMapping(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = {};

  const lowerHeaders = headers.map((h) => h.toLowerCase());

  lowerHeaders.forEach((header, index) => {
    const originalHeader = headers[index];

    if (header.includes("vin")) {
      mapping.vin = originalHeader;
    } else if (header.includes("stock") && header.includes("number")) {
      mapping.stock_number = originalHeader;
    } else if (header === "stock" || header === "stock#") {
      mapping.stock_number = originalHeader;
    } else if (header === "year") {
      mapping.year = originalHeader;
    } else if (header === "make") {
      mapping.make = originalHeader;
    } else if (header === "model") {
      mapping.model = originalHeader;
    } else if (header === "trim") {
      mapping.trim = originalHeader;
    } else if (header === "price") {
      mapping.price = originalHeader;
    } else if (header.includes("mileage") || header.includes("miles")) {
      mapping.mileage = originalHeader;
    } else if (header === "status") {
      mapping.status = originalHeader;
    } else if (header === "title") {
      mapping.title = originalHeader;
    } else if (header.includes("description")) {
      mapping.description = originalHeader;
    } else if (header.includes("body") && header.includes("style")) {
      mapping.body_style = originalHeader;
    } else if (header.includes("fuel")) {
      mapping.fuel_type = originalHeader;
    } else if (header.includes("engine")) {
      mapping.engine = originalHeader;
    } else if (header.includes("transmission")) {
      mapping.transmission = originalHeader;
    } else if (header.includes("drivetrain") || header.includes("drive")) {
      mapping.drivetrain = originalHeader;
    }
  });

  return mapping;
}

export function mapRowsToListings(
  rows: any[][],
  headers: string[],
  mapping: ColumnMapping
): ParsedRow[] {
  return rows.map((row) => {
    const rowObj: any = {};
    headers.forEach((header, index) => {
      rowObj[header] = row[index];
    });

    const parsed: ParsedRow = {};

    // Skip columns mapped to __ignore__ sentinel value
    if (mapping.vin && mapping.vin !== "__ignore__") 
      parsed.vin = rowObj[mapping.vin]?.toString().trim();
    if (mapping.stock_number && mapping.stock_number !== "__ignore__")
      parsed.stock_number = rowObj[mapping.stock_number]?.toString().trim();
    if (mapping.year && mapping.year !== "__ignore__") {
      const yearVal = rowObj[mapping.year];
      parsed.year = yearVal ? parseInt(yearVal.toString()) : undefined;
    }
    if (mapping.make && mapping.make !== "__ignore__") 
      parsed.make = rowObj[mapping.make]?.toString().trim();
    if (mapping.model && mapping.model !== "__ignore__") 
      parsed.model = rowObj[mapping.model]?.toString().trim();
    if (mapping.trim && mapping.trim !== "__ignore__") 
      parsed.trim = rowObj[mapping.trim]?.toString().trim();
    if (mapping.price && mapping.price !== "__ignore__") {
      const priceVal = rowObj[mapping.price];
      if (priceVal) {
        const priceStr = priceVal.toString().replace(/[$,]/g, "");
        parsed.price = parseFloat(priceStr);
      }
    }
    if (mapping.mileage && mapping.mileage !== "__ignore__") {
      const mileageVal = rowObj[mapping.mileage];
      if (mileageVal) {
        const mileageStr = mileageVal.toString().replace(/[,]/g, "");
        parsed.mileage = parseInt(mileageStr);
      }
    }
    if (mapping.status && mapping.status !== "__ignore__") 
      parsed.status = rowObj[mapping.status]?.toString().trim();
    if (mapping.title && mapping.title !== "__ignore__") 
      parsed.title = rowObj[mapping.title]?.toString().trim();
    if (mapping.description && mapping.description !== "__ignore__")
      parsed.description = rowObj[mapping.description]?.toString().trim();
    if (mapping.body_style && mapping.body_style !== "__ignore__")
      parsed.body_style = rowObj[mapping.body_style]?.toString().trim();
    if (mapping.fuel_type && mapping.fuel_type !== "__ignore__")
      parsed.fuel_type = rowObj[mapping.fuel_type]?.toString().trim();
    if (mapping.engine && mapping.engine !== "__ignore__")
      parsed.engine = rowObj[mapping.engine]?.toString().trim();
    if (mapping.transmission && mapping.transmission !== "__ignore__")
      parsed.transmission = rowObj[mapping.transmission]?.toString().trim();
    if (mapping.drivetrain && mapping.drivetrain !== "__ignore__")
      parsed.drivetrain = rowObj[mapping.drivetrain]?.toString().trim();

    return parsed;
  });
}
