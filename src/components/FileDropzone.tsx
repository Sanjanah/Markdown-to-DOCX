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
      className={`relative w-full overflow-hidden rounded-2xl border-2 border-dashed transition-colors duration-300 ${
        isHovered
          ? "border-emerald-500 bg-emerald-50/50"
          : "border-gray-200 bg-gray-50/50 hover:bg-gray-100 hover:border-gray-300"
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
          className={`mb-4 flex h-16 w-16 items-center justify-center rounded-full ${
            isHovered ? "bg-emerald-100 text-emerald-600" : "bg-white text-gray-400 shadow-sm"
          }`}
        >
          <UploadCloud className="h-8 w-8" />
        </motion.div>
        <h3 className="text-lg font-medium text-gray-900">
          Drop your markdown files here
        </h3>
        <p className="mt-2 text-sm text-gray-500 max-w-sm">
          Drag and drop multiple .md files or click to browse. Files remain strictly local.
        </p>
      </div>
    </div>
  );
}
