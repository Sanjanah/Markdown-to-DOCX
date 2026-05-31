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
            className="group relative flex items-center gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
          >
            {/* Icon Status */}
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-50">
              {item.status === "pending" && <FileText className="h-5 w-5 text-gray-400" />}
              {item.status === "converting" && <Loader2 className="h-5 w-5 animate-spin text-emerald-500" />}
              {item.status === "done" && <CheckCircle className="h-5 w-5 text-emerald-500" />}
              {item.status === "error" && <AlertCircle className="h-5 w-5 text-red-500" />}
            </div>

            {/* Content */}
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-medium text-gray-900">
                  {item.file.name}
                </p>
                <span className="shrink-0 text-xs text-gray-500">
                  {(item.file.size / 1024).toFixed(1)} KB
                </span>
              </div>

              {/* Progress / Status details */}
              <div className="mt-1 flex items-center justify-between">
                <p className="text-xs text-gray-500">
                  {item.status === "pending" && "Waiting in queue..."}
                  {item.status === "converting" && "Converting locally..."}
                  {item.status === "done" && "Conversion complete"}
                  {item.status === "error" && (
                    <span className="text-red-500">{item.error || "Failed to convert"}</span>
                  )}
                </p>

                {item.status === "converting" && (
                  <span className="text-xs font-medium text-emerald-600">
                    {Math.round(item.progress)}%
                  </span>
                )}
              </div>

              {/* Progress bar */}
              {item.status === "converting" && (
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                  <motion.div
                    className="h-full bg-emerald-500"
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
              className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-400 opacity-0 shadow-sm transition-all hover:text-red-500 group-hover:opacity-100 focus:opacity-100"
              aria-label="Remove file"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
