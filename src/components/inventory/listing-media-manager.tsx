"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import {
  uploadListingImage,
  uploadListingDocument,
  deleteListingImage,
  deleteListingDocument,
  setPrimaryImage,
  reorderListingImages,
  getListingImages,
  getListingDocuments,
} from "@/lib/storage/upload-media";
import {
  Upload,
  X,
  Star,
  FileText,
  Loader2,
  GripVertical,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

type ListingMediaManagerProps = {
  listing_id: string;
  dealership_id: string;
};

export function ListingMediaManager({
  listing_id,
  dealership_id,
}: ListingMediaManagerProps) {
  const { toast } = useToast();
  const [images, setImages] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingDocument, setIsUploadingDocument] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [isDraggingDocument, setIsDraggingDocument] = useState(false);

  useEffect(() => {
    loadMedia();
  }, [listing_id]);

  const loadMedia = async () => {
    try {
      const [imagesData, documentsData] = await Promise.all([
        getListingImages(listing_id),
        getListingDocuments(listing_id),
      ]);

      setImages(imagesData);
      setDocuments(documentsData);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load media",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingImage(true);

    try {
      const uploadPromises = Array.from(files).map((file, index) => {
        const position = images.length + index;
        const is_primary = images.length === 0 && index === 0;
        return uploadListingImage(
          file,
          listing_id,
          dealership_id,
          position,
          is_primary
        );
      });

      await Promise.all(uploadPromises);

      toast({
        title: "Images Uploaded",
        description: `${files.length} image(s) uploaded successfully`,
      });

      await loadMedia();
    } catch (error: any) {
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload images",
        variant: "destructive",
      });
    } finally {
      setIsUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleDocumentUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingDocument(true);

    try {
      const uploadPromises = Array.from(files).map((file) =>
        uploadListingDocument(file, listing_id, dealership_id)
      );

      await Promise.all(uploadPromises);

      toast({
        title: "Documents Uploaded",
        description: `${files.length} document(s) uploaded successfully`,
      });

      await loadMedia();
    } catch (error: any) {
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload documents",
        variant: "destructive",
      });
    } finally {
      setIsUploadingDocument(false);
      e.target.value = "";
    }
  };

  const handleDeleteImage = async (image_id: string) => {
    try {
      await deleteListingImage(image_id);
      toast({
        title: "Image Deleted",
        description: "Image removed successfully",
      });
      await loadMedia();
    } catch (error: any) {
      toast({
        title: "Delete Failed",
        description: error.message || "Failed to delete image",
        variant: "destructive",
      });
    }
  };

  const handleDeleteDocument = async (document_id: string) => {
    try {
      await deleteListingDocument(document_id);
      toast({
        title: "Document Deleted",
        description: "Document removed successfully",
      });
      await loadMedia();
    } catch (error: any) {
      toast({
        title: "Delete Failed",
        description: error.message || "Failed to delete document",
        variant: "destructive",
      });
    }
  };

  const handleSetPrimary = async (image_id: string) => {
    try {
      await setPrimaryImage(image_id, listing_id);
      toast({
        title: "Primary Image Set",
        description: "Primary image updated",
      });
      await loadMedia();
    } catch (error: any) {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to set primary image",
        variant: "destructive",
      });
    }
  };

  const handleImageDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingImage(false);

    const files = Array.from(e.dataTransfer.files).filter((file) =>
      file.type.startsWith("image/")
    );

    if (files.length === 0) {
      toast({
        title: "Invalid Files",
        description: "Please drop only image files",
        variant: "destructive",
      });
      return;
    }

    setIsUploadingImage(true);

    try {
      const uploadPromises = files.map((file, index) => {
        const position = images.length + index;
        const is_primary = images.length === 0 && index === 0;
        return uploadListingImage(
          file,
          listing_id,
          dealership_id,
          position,
          is_primary
        );
      });

      await Promise.all(uploadPromises);

      toast({
        title: "Images Uploaded",
        description: `${files.length} image(s) uploaded successfully`,
      });

      await loadMedia();
    } catch (error: any) {
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload images",
        variant: "destructive",
      });
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleDocumentDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingDocument(false);

    const files = Array.from(e.dataTransfer.files);

    if (files.length === 0) return;

    setIsUploadingDocument(true);

    try {
      const uploadPromises = files.map((file) =>
        uploadListingDocument(file, listing_id, dealership_id)
      );

      await Promise.all(uploadPromises);

      toast({
        title: "Documents Uploaded",
        description: `${files.length} document(s) uploaded successfully`,
      });

      await loadMedia();
    } catch (error: any) {
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload documents",
        variant: "destructive",
      });
    } finally {
      setIsUploadingDocument(false);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Images Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Photos</span>
            <div>
              <Input
                id="image-upload"
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImageUpload}
                disabled={isUploadingImage}
              />
              <Label htmlFor="image-upload">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isUploadingImage}
                  asChild
                >
                  <span>
                    {isUploadingImage ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="mr-2 h-4 w-4" />
                    )}
                    Upload Photos
                  </span>
                </Button>
              </Label>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent
          onDrop={handleImageDrop}
          onDragOver={handleDragOver}
          onDragEnter={() => setIsDraggingImage(true)}
          onDragLeave={() => setIsDraggingImage(false)}
          className={`transition-colors ${
            isDraggingImage ? "bg-primary/5 border-2 border-primary border-dashed" : ""
          }`}
        >
          {images.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
              <Upload className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="font-medium">Drag and drop photos here</p>
              <p className="text-sm mt-1">or use the Upload Photos button above</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((image) => (
                <div
                  key={image.id}
                  className="relative group rounded-lg overflow-hidden border"
                >
                  <img
                    src={image.image_url}
                    alt="Listing"
                    className="w-full h-48 object-cover"
                  />

                  {image.is_primary && (
                    <div className="absolute top-2 left-2">
                      <Badge className="bg-yellow-500 text-white">
                        <Star className="h-3 w-3 mr-1 fill-white" />
                        Primary
                      </Badge>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    {!image.is_primary && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleSetPrimary(image.id)}
                      >
                        <Star className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteImage(image.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Documents Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Documents</span>
            <div>
              <Input
                id="document-upload"
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                multiple
                className="hidden"
                onChange={handleDocumentUpload}
                disabled={isUploadingDocument}
              />
              <Label htmlFor="document-upload">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isUploadingDocument}
                  asChild
                >
                  <span>
                    {isUploadingDocument ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="mr-2 h-4 w-4" />
                    )}
                    Upload Documents
                  </span>
                </Button>
              </Label>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent
          onDrop={handleDocumentDrop}
          onDragOver={handleDragOver}
          onDragEnter={() => setIsDraggingDocument(true)}
          onDragLeave={() => setIsDraggingDocument(false)}
          className={`transition-colors ${
            isDraggingDocument ? "bg-primary/5 border-2 border-primary border-dashed" : ""
          }`}
        >
          {documents.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="font-medium">Drag and drop documents here</p>
              <p className="text-sm mt-1">or use the Upload Documents button above</p>
            </div>
          ) : (
            <div className="space-y-2">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">
                        Document.{doc.document_type}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(doc.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteDocument(doc.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
