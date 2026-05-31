import React, { useState, useCallback, useEffect } from "react";
import { FileDropzone } from "./components/FileDropzone";
import { FileList } from "./components/FileList";
import { FileItem } from "./types";
import { convertMarkdownToDocx } from "./lib/converter";
import { Copy, FileDown, Layers, Settings, Sun, Moon } from "lucide-react";
import { motion } from "motion/react";

export default function App() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [includeTableBorders, setIncludeTableBorders] = useState(true);
  const [baseFont, setBaseFont] = useState("Aptos");
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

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
        await convertMarkdownToDocx(text, outName, { includeTableBorders, baseFont });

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
    <div className="min-h-screen bg-surface px-4 py-12 font-sans selection:bg-primary-container selection:text-on-primary-container md:px-8 transition-colors duration-300">
      
      {/* Dark Mode Toggle */}
      <div className="absolute top-4 right-4 md:top-6 md:right-6">
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-container-high text-on-surface hover:bg-surface-variant transition-colors"
          aria-label="Toggle dark mode"
        >
          {isDarkMode ? <Sun className="h-6 w-6" /> : <Moon className="h-6 w-6" />}
        </button>
      </div>

      <div className="mx-auto max-w-2xl">
        
        {/* Header section */}
        <header className="mb-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-[24px] bg-primary-container text-on-primary-container shadow-sm"
          >
            <Layers className="h-8 w-8" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-4xl font-normal tracking-tight text-on-surface sm:text-5xl"
          >
            Markdown to DOCX
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="mt-4 text-on-surface-variant text-lg"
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
            className="rounded-[32px] bg-surface-container-low shadow-md overflow-hidden"
          >
            <div className="p-6 sm:p-8">
              <FileDropzone onFilesSelected={handleFilesSelected} />

              <FileList files={files} onRemove={removeFile} />

              {/* Settings Panel */}
              <div className="mt-8 rounded-2xl bg-surface-container p-6">
                <div className="mb-5 flex items-center gap-3">
                  <Settings className="h-5 w-5 text-on-surface-variant" />
                  <h3 className="text-base font-medium text-on-surface">Conversion Settings</h3>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="baseFont" className="mb-2 block text-sm font-medium text-on-surface-variant">
                      Base Font Style
                    </label>
                    <select
                      id="baseFont"
                      value={baseFont}
                      onChange={(e) => setBaseFont(e.target.value)}
                      className="block w-full rounded-t-md rounded-b-none border-0 border-b-2 border-on-surface-variant bg-surface-variant py-3 px-4 text-on-surface focus:border-primary focus:ring-0 focus:outline-none sm:text-base transition-colors"
                    >
                      <option value="Aptos">Aptos</option>
                      <option value="Calibri">Calibri</option>
                      <option value="Times New Roman">Times New Roman</option>
                      <option value="Inter">Inter</option>
                      <option value="Arial">Arial</option>
                      <option value="Roboto">Roboto</option>
                    </select>
                  </div>
                  <div className="flex items-center">
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        className="peer sr-only"
                        checked={includeTableBorders}
                        onChange={(e) => setIncludeTableBorders(e.target.checked)}
                      />
                      <div className="peer h-7 w-12 rounded-full bg-surface-variant after:absolute after:left-[2px] after:top-[2px] after:h-6 after:w-6 after:rounded-full after:bg-outline after:transition-all after:content-[''] hover:after:bg-on-surface-variant peer-checked:bg-primary peer-checked:after:translate-x-full peer-checked:after:bg-on-primary hover:peer-checked:after:bg-primary-container peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20"></div>
                      <span className="ml-4 text-base font-medium text-on-surface">Include Table Borders</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              {files.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 flex items-center justify-between pt-4"
                >
                  <div className="text-sm font-medium text-on-surface-variant">
                    <span className="text-primary">{files.length}</span> file{files.length > 1 ? "s" : ""} selected
                  </div>
                  <button
                    onClick={processFiles}
                    disabled={isProcessing || pendingCount === 0}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-on-primary shadow-sm transition-all hover:bg-primary/90 focus:outline-none focus:ring-4 focus:ring-primary/20 disabled:pointer-events-none disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <Layers className="h-5 w-5 animate-pulse" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <FileDown className="h-5 w-5" />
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
        <footer className="mt-12 text-center text-sm font-medium text-outline">
          Powered by completely local browser execution.
        </footer>
      </div>
    </div>
  );
}
