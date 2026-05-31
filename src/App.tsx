import React, { useState, useCallback } from "react";
import { FileDropzone } from "./components/FileDropzone";
import { FileList } from "./components/FileList";
import { FileItem } from "./types";
import { convertMarkdownToDocx } from "./lib/converter";
import { Copy, FileDown, Layers } from "lucide-react";
import { motion } from "motion/react";

export default function App() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFilesSelected = (selectedFiles: File[]) => {
    const newItems: FileItem[] = selectedFiles.map((file) => ({
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(),
      file,
      status: "pending",
      progress: 0,
    }));
    setFiles((prev) => [...prev, ...newItems]);
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const processFiles = async () => {
    setIsProcessing(true);
    
    // Process files sequentially to maintain predictable local memory usage
    for (const [index, fileItem] of files.entries()) {
      if (fileItem.status === "done" || fileItem.status === "converting") continue;
      
      setFiles((prev) =>
        prev.map((f) => (f.id === fileItem.id ? { ...f, status: "converting", progress: 10 } : f))
      );

      try {
        const text = await fileItem.file.text();
        
        // Fake progressive processing chunking for UI effect on large files 
        // since processing is synchronous/blocking in JS thread normally
        setFiles((prev) =>
          prev.map((f) => (f.id === fileItem.id ? { ...f, progress: 40 } : f))
        );
        
        // Yield to event loop to allow UI updates
        await new Promise((resolve) => setTimeout(resolve, 50));
        
        const outName = fileItem.file.name.replace(/\.md(x)?$/i, "") + ".docx";
        await convertMarkdownToDocx(text, outName);

        setFiles((prev) =>
          prev.map((f) => (f.id === fileItem.id ? { ...f, status: "done", progress: 100 } : f))
        );
      } catch (err: any) {
        setFiles((prev) =>
          prev.map((f) => (f.id === fileItem.id ? { ...f, status: "error", error: err.message, progress: 0 } : f))
        );
      }
    }
    
    setIsProcessing(false);
  };

  const pendingCount = files.filter((f) => f.status === "pending").length;
  const doneCount = files.filter((f) => f.status === "done").length;

  return (
    <div className="min-h-screen bg-neutral-50 px-4 py-12 font-sans selection:bg-emerald-100 selection:text-emerald-900 md:px-8">
      <div className="mx-auto max-w-2xl">
        
        {/* Header section */}
        <header className="mb-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm ring-1 ring-gray-900/5"
          >
            <Layers className="h-6 w-6" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl"
          >
            Markdown to DOCX
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="mt-3 text-gray-600"
          >
            Convert your documents instantly. All processing happens locally in your browser.
          </motion.p>
        </header>

        {/* Main Content Area */}
        <main>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-3xl bg-white p-2 shadow-sm ring-1 ring-gray-900/5"
          >
            <div className="rounded-2xl bg-white p-6 sm:p-8">
              <FileDropzone onFilesSelected={handleFilesSelected} />

              <FileList files={files} onRemove={removeFile} />

              {/* Action Bar */}
              {files.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 flex items-center justify-between border-t border-gray-100 pt-6"
                >
                  <div className="text-sm text-gray-500">
                    <span className="font-medium text-gray-900">{files.length}</span> file{files.length > 1 ? "s" : ""} selected
                  </div>
                  <button
                    onClick={processFiles}
                    disabled={isProcessing || pendingCount === 0}
                    className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-gray-800 focus:ring-4 focus:ring-gray-200 disabled:pointer-events-none disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <Layers className="h-4 w-4 animate-pulse" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <FileDown className="h-4 w-4" />
                        {pendingCount > 0 ? `Convert ${pendingCount} files` : "All files processed"}
                      </>
                    )}
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </main>
        
        {/* Footer */}
        <footer className="mt-12 text-center text-sm text-gray-400">
          Powered by completely local browser execution.
        </footer>
      </div>
    </div>
  );
}
