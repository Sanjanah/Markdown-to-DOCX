export interface FileItem {
  id: string;
  file: File;
  status: "pending" | "converting" | "done" | "error";
  progress: number;
  error?: string;
}
