"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/components/ui/use-toast";
import { useDealerContext } from "@/lib/auth/dealer-context";
import {
  parseUploadedFile,
  mapRowsToListings,
  ColumnMapping,
} from "@/lib/inventory/parse-bulk-upload";
import {
  bulkImportListings,
  generateErrorReport,
  ImportResult,
} from "@/lib/inventory/bulk-import";
import { Upload, Loader2, Download, CheckCircle2, XCircle } from "lucide-react";

type BulkUploadDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
};

type Step = "upload" | "mapping" | "preview" | "importing" | "results";

export function BulkUploadDialog({
  open,
  onOpenChange,
  onSuccess,
}: BulkUploadDialogProps) {
  const { activeDealershipId } = useDealerContext();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<any[][]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({});
  const [importResults, setImportResults] = useState<ImportResult[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const [successfulRows, setSuccessfulRows] = useState(0);
  const [failedRows, setFailedRows] = useState(0);

  // Normalize headers to ensure no empty values for Select
  const normalizedHeaders = headers.map((header, index) => {
    const clean = header?.trim();
    return {
      label: clean || `Column ${index + 1}`,
      value: clean || `__column_${index}`,
    };
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const validExtensions = [".csv", ".xls", ".xlsx", ".tsv"];
    const fileExtension = selectedFile.name.substring(
      selectedFile.name.lastIndexOf(".")
    );

    if (!validExtensions.includes(fileExtension.toLowerCase())) {
      toast({
        title: "Invalid File Type",
        description: "Please upload a CSV, XLS, XLSX, or TSV file",
        variant: "destructive",
      });
      return;
    }

    try {
      const parsed = await parseUploadedFile(selectedFile);
      setFile(selectedFile);
      setHeaders(parsed.headers);
      setRows(parsed.rows);
      setMapping(parsed.suggestedMapping);
      setStep("mapping");
    } catch (error: any) {
      toast({
        title: "Parse Error",
        description: error.message || "Failed to parse file",
        variant: "destructive",
      });
    }
  };

  const handlePreview = () => {
    if (!mapping.vin) {
      toast({
        title: "VIN Required",
        description: "Please map the VIN column to continue",
        variant: "destructive",
      });
      return;
    }

    setStep("preview");
  };

  const handleImport = async () => {
    if (!activeDealershipId) {
      toast({
        title: "Error",
        description: "Dealership context not found",
        variant: "destructive",
      });
      return;
    }

    setStep("importing");

    try {
      const parsedRows = mapRowsToListings(rows, headers, mapping);

      const results = await bulkImportListings(parsedRows, activeDealershipId);

      setImportResults(results.results);
      setTotalRows(results.totalRows);
      setSuccessfulRows(results.successfulRows);
      setFailedRows(results.failedRows);
      setStep("results");

      if (results.successfulRows > 0) {
        onSuccess();
      }
    } catch (error: any) {
      toast({
        title: "Import Failed",
        description: error.message || "Failed to import listings",
        variant: "destructive",
      });
      setStep("preview");
    }
  };

  const handleDownloadErrorReport = () => {
    const csv = generateErrorReport(importResults);
    if (!csv) return;

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "import-errors.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleClose = () => {
    setStep("upload");
    setFile(null);
    setHeaders([]);
    setRows([]);
    setMapping({});
    setImportResults([]);
    setTotalRows(0);
    setSuccessfulRows(0);
    setFailedRows(0);
    onOpenChange(false);
  };

  const previewData = rows.slice(0, 10);
  const mappedPreview = mapRowsToListings(previewData, headers, mapping);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bulk Upload Inventory</DialogTitle>
          <DialogDescription>
            {step === "upload" && "Upload a CSV, XLS, XLSX, or TSV file"}
            {step === "mapping" && "Map columns to vehicle fields"}
            {step === "preview" && "Preview data before import"}
            {step === "importing" && "Importing listings..."}
            {step === "results" && "Import completed"}
          </DialogDescription>
        </DialogHeader>

        {step === "upload" && (
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="file">Select File</Label>
              <Input
                id="file"
                type="file"
                accept=".csv,.xls,.xlsx,.tsv"
                onChange={handleFileSelect}
              />
              <p className="text-sm text-muted-foreground mt-1">
                Supported formats: CSV, XLS, XLSX, TSV
              </p>
            </div>
          </div>
        )}

        {step === "mapping" && (
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>VIN *</Label>
                <Select
                  value={mapping.vin}
                  onValueChange={(value) =>
                    setMapping((prev) => ({ ...prev, vin: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select column" />
                  </SelectTrigger>
                  <SelectContent>
                    {headers.map((h) => (
                      <SelectItem key={h} value={h}>
                        {h}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Stock Number</Label>
                <Select
                  value={mapping.stock_number}
                  onValueChange={(value) =>
                    setMapping((prev) => ({ ...prev, stock_number: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select column" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__ignore__">None</SelectItem>
                    {normalizedHeaders.map((h) => (
                      <SelectItem key={h.value} value={h.value}>
                        {h.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Year</Label>
                <Select
                  value={mapping.year}
                  onValueChange={(value) =>
                    setMapping((prev) => ({ ...prev, year: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select column" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__ignore__">None</SelectItem>
                    {normalizedHeaders.map((h) => (
                      <SelectItem key={h.value} value={h.value}>
                        {h.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Make</Label>
                <Select
                  value={mapping.make}
                  onValueChange={(value) =>
                    setMapping((prev) => ({ ...prev, make: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select column" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__ignore__">None</SelectItem>
                    {normalizedHeaders.map((h) => (
                      <SelectItem key={h.value} value={h.value}>
                        {h.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Model</Label>
                <Select
                  value={mapping.model}
                  onValueChange={(value) =>
                    setMapping((prev) => ({ ...prev, model: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select column" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__ignore__">None</SelectItem>
                    {normalizedHeaders.map((h) => (
                      <SelectItem key={h.value} value={h.value}>
                        {h.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Status</Label>
                <Select
                  value={mapping.status}
                  onValueChange={(value) =>
                    setMapping((prev) => ({ ...prev, status: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select column" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__ignore__">None</SelectItem>
                    {normalizedHeaders.map((h) => (
                      <SelectItem key={h.value} value={h.value}>
                        {h.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              Missing fields will be filled automatically via VIN decoding where
              possible
            </p>
          </div>
        )}

        {step === "preview" && (
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              Showing first 10 rows. {rows.length} total rows will be imported.
            </p>

            <ScrollArea className="h-96 border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>VIN</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Year</TableHead>
                    <TableHead>Make</TableHead>
                    <TableHead>Model</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mappedPreview.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-mono text-xs">
                        {row.vin}
                      </TableCell>
                      <TableCell>{row.stock_number || "-"}</TableCell>
                      <TableCell>{row.year || "-"}</TableCell>
                      <TableCell>{row.make || "-"}</TableCell>
                      <TableCell>{row.model || "-"}</TableCell>
                      <TableCell>{row.status || "draft"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </div>
        )}

        {step === "importing" && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-lg font-semibold">Importing listings...</p>
            <p className="text-sm text-muted-foreground">
              This may take a few minutes
            </p>
          </div>
        )}

        {step === "results" && (
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 border rounded-md">
                <p className="text-sm text-muted-foreground">Total Rows</p>
                <p className="text-2xl font-semibold">{totalRows}</p>
              </div>

              <div className="p-4 border rounded-md border-green-500/20 bg-green-500/5">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  Successful
                </p>
                <p className="text-2xl font-semibold text-green-600">
                  {successfulRows}
                </p>
              </div>

              <div className="p-4 border rounded-md border-red-500/20 bg-red-500/5">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <XCircle className="h-4 w-4 text-red-600" />
                  Failed
                </p>
                <p className="text-2xl font-semibold text-red-600">
                  {failedRows}
                </p>
              </div>
            </div>

            {failedRows > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Failed Rows</p>
                <ScrollArea className="h-48 border rounded-md p-4">
                  {importResults
                    .filter((r) => !r.success)
                    .map((result, index) => (
                      <div
                        key={index}
                        className="text-sm py-2 border-b last:border-0"
                      >
                        <span className="font-semibold">
                          Row {result.rowNumber}:
                        </span>{" "}
                        {result.error}
                      </div>
                    ))}
                </ScrollArea>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadErrorReport}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download Error Report
                </Button>
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          {step === "upload" && (
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
          )}

          {step === "mapping" && (
            <>
              <Button variant="outline" onClick={() => setStep("upload")}>
                Back
              </Button>
              <Button onClick={handlePreview}>Preview</Button>
            </>
          )}

          {step === "preview" && (
            <>
              <Button variant="outline" onClick={() => setStep("mapping")}>
                Back
              </Button>
              <Button onClick={handleImport}>
                <Upload className="mr-2 h-4 w-4" />
                Import {rows.length} Listings
              </Button>
            </>
          )}

          {step === "results" && (
            <Button onClick={handleClose}>Close</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
