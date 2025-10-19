import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, FileText } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { useToast } from "../hooks/use-toast";
import { supabase } from "../integrations/supabase/client";

export const PDFUpload = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleFileUpload = async (file: File) => {
    if (!file.type.includes("pdf")) {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF file",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload a file smaller than 20MB",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast({
          title: "Authentication required",
          description: "Please sign in to upload documents",
          variant: "destructive",
        });
        navigate("/auth");
        return;
      }

      // Upload to storage
      const fileName = `${user.id}/${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("documents")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Save document metadata to database
      const { data: document, error: dbError } = await supabase
        .from("documents")
        .insert({
          user_id: user.id,
          title: file.name,
          file_path: fileName,
          file_size: file.size,
        })
        .select()
        .single();

      if (dbError) throw dbError;

      toast({
        title: "Success!",
        description: "Your document has been uploaded",
      });

      navigate(`/document/${document.id}`);
    } catch (error: any) {
      console.error("Upload error:", error);
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload document",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileUpload(file);
    }
  }, []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  return (
    <Card
      className={`relative border-2 border-dashed transition-all ${
        isDragging
          ? "border-primary bg-primary/5 shadow-primary"
          : "border-border hover:border-primary/50"
      }`}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
    >
      <div className="p-12 text-center">
        <div className="flex justify-center mb-6">
          <div className="rounded-full bg-gradient-primary p-6">
            {isUploading ? (
              <FileText className="h-12 w-12 text-primary-foreground animate-pulse" />
            ) : (
              <Upload className="h-12 w-12 text-primary-foreground" />
            )}
          </div>
        </div>

        <h3 className="text-2xl font-bold mb-2">
          {isUploading ? "Uploading..." : "Upload Your PDF"}
        </h3>
        <p className="text-muted-foreground mb-6">
          Drag and drop your PDF file here, or click to browse
        </p>

        <input
          type="file"
          id="file-upload"
          className="hidden"
          accept=".pdf"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileUpload(file);
          }}
          disabled={isUploading}
        />

        <Button
          asChild
          size="lg"
          disabled={isUploading}
          className="bg-gradient-primary hover:opacity-90"
        >
          <label htmlFor="file-upload" className="cursor-pointer">
            {isUploading ? "Uploading..." : "Select PDF File"}
          </label>
        </Button>

        <p className="text-sm text-muted-foreground mt-4">
          Maximum file size: 20MB
        </p>
      </div>
    </Card>
  );
};
