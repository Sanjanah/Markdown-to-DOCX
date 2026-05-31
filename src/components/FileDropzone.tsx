import React, { useCallback, useState } from "react";
import { UploadCloud } from "lucide-react";
import { motion } from "motion/react";

interface FileDropzoneProps {
  onFilesSelected: (files: File[]) => void;
}

export function FileDropzone({ onFilesSelected }: FileDropzoneProps) {
  const [isHovered, setIsHovered] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsHovered(false);
      const droppedFiles = Array.from(e.dataTransfer.files).filter(
        (file) => file.name.endsWith(".md") || file.name.endsWith(".markdown")
      );
      if (droppedFiles.length > 0) {
        onFilesSelected(droppedFiles);
      }
    },
    [onFilesSelected]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files).filter(
        (file) => file.name.endsWith(".md") || file.name.endsWith(".markdown")
      );
      onFilesSelected(selectedFiles);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsHovered(true);
      }}
      onDragLeave={() => setIsHovered(false)}
      onDrop={handleDrop}
      className={`relative w-full overflow-hidden rounded-[24px] border-2 transition-all duration-300 ${
        isHovered
          ? "border-primary bg-primary-container"
          : "border-outline border-dashed bg-surface hover:bg-surface-variant hover:border-outline-variant"
      }`}
    >
      <input
        type="file"
        multiple
        accept=".md,.markdown"
        onChange={handleChange}
        className="absolute inset-0 cursor-pointer opacity-0"
        aria-label="Upload Markdown files"
      />
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <motion.div
          animate={{ y: isHovered ? -5 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className={`mb-5 flex h-16 w-16 items-center justify-center rounded-full ${
            isHovered ? "bg-primary text-on-primary" : "bg-surface-variant text-on-surface-variant shadow-sm"
          }`}
        >
          <UploadCloud className="h-8 w-8" />
        </motion.div>
        <h3 className={`text-xl font-medium ${isHovered ? "text-on-primary-container" : "text-on-surface"}`}>
          Drop your markdown files here
        </h3>
        <p className={`mt-2 text-sm max-w-sm ${isHovered ? "text-on-primary-container/80" : "text-on-surface-variant"}`}>
          Drag and drop multiple .md files or click to browse. Files remain strictly local.
        </p>
      </div>
    </div>
  );
}
