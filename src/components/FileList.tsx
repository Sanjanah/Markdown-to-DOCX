import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { FileText, CheckCircle, AlertCircle, Loader2, X } from "lucide-react";
import { FileItem } from "../types";

interface FileListProps {
  files: FileItem[];
  onRemove: (id: string) => void;
}

export function FileList({ files, onRemove }: FileListProps) {
  if (files.length === 0) return null;

  return (
    <div className="mt-8 flex flex-col gap-3">
      <AnimatePresence mode="popLayout">
        {files.map((item) => (
          <motion.div
            layout
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            key={item.id}
            className="group relative flex items-center gap-4 rounded-[16px] bg-surface p-4 shadow-sm ring-1 ring-outline-variant"
          >
            {/* Icon Status */}
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${item.status === 'done' ? 'bg-primary-container' : item.status === 'error' ? 'bg-error-container' : 'bg-surface-variant'}`}>
              {item.status === "pending" && <FileText className="h-6 w-6 text-on-surface-variant" />}
              {item.status === "converting" && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
              {item.status === "done" && <CheckCircle className="h-6 w-6 text-on-primary-container" />}
              {item.status === "error" && <AlertCircle className="h-6 w-6 text-on-error-container" />}
            </div>

            {/* Content */}
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-base font-medium text-on-surface">
                  {item.file.name}
                </p>
                <span className="shrink-0 text-sm font-medium text-on-surface-variant">
                  {(item.file.size / 1024).toFixed(1)} KB
                </span>
              </div>

              {/* Progress / Status details */}
              <div className="mt-1 flex items-center justify-between">
                <p className="text-sm text-on-surface-variant">
                  {item.status === "pending" && "Waiting in queue..."}
                  {item.status === "converting" && "Converting locally..."}
                  {item.status === "done" && "Conversion complete"}
                  {item.status === "error" && (
                    <span className="text-error">{item.error || "Failed to convert"}</span>
                  )}
                </p>

                {item.status === "converting" && (
                  <span className="text-sm font-medium text-primary">
                    {Math.round(item.progress)}%
                  </span>
                )}
              </div>

              {/* Progress bar */}
              {item.status === "converting" && (
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-variant">
                  <motion.div
                    className="h-full bg-primary"
                    initial={{ width: "0%" }}
                    animate={{ width: `${item.progress}%` }}
                    transition={{ ease: "linear", duration: 0.1 }}
                  />
                </div>
              )}
            </div>

            {/* Actions */}
            <button
              onClick={() => onRemove(item.id)}
              className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border border-outline-variant bg-surface text-outline opacity-0 shadow-sm transition-all hover:text-error hover:border-error hover:bg-error-container group-hover:opacity-100 focus:opacity-100"
              aria-label="Remove file"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
