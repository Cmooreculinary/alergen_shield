"use client";

import { useState, useRef, DragEvent } from "react";
import { Upload, FileText, ImageIcon, Loader2, CheckCircle2, XCircle, ChevronDown, ChevronUp } from "lucide-react";
import { FileParseResult, ParsedRecipeItem } from "@/types/contract";

interface FileUploadProps {
  onItemsExtracted: (items: ParsedRecipeItem[]) => void;
  label?: string;
}

const ACCEPTED = ".pdf,.csv,.xlsx,.xls,.txt,.md,.docx,.jpg,.jpeg,.png";

export default function FileUpload({ onItemsExtracted, label = "Upload Recipes or Menu File" }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<FileParseResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filename, setFilename] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    setFilename(file.name);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data: FileParseResult = await res.json();

      if (!res.ok) {
        throw new Error((data as unknown as { error: string }).error || "Upload failed.");
      }

      setResult(data);
      setExpanded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const useItem = (item: ParsedRecipeItem) => onItemsExtracted([item]);
  const useAll = () => result && onItemsExtracted(result.items);

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => !isLoading && inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-6 flex flex-col items-center text-center cursor-pointer transition-colors ${
          isDragging ? "border-blue-400 bg-blue-50" : "border-slate-200 hover:border-slate-400 bg-white"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          className="sr-only"
          onChange={onInputChange}
        />
        {isLoading ? (
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-2" />
        ) : (
          <div className="flex gap-2 mb-2 text-slate-400">
            <Upload className="w-6 h-6" />
            <FileText className="w-6 h-6" />
            <ImageIcon className="w-6 h-6" />
          </div>
        )}
        <p className="text-sm font-medium text-slate-700">
          {isLoading ? "Processing file…" : "Drop a file or click to browse"}
        </p>
        <p className="text-xs text-slate-400 mt-1">
          PDF, CSV, Excel, Word, TXT, JPG, PNG — up to 20 MB
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <p className="text-emerald-800 text-sm font-medium flex-1">
              Extracted <strong>{result.items.length}</strong> item{result.items.length !== 1 ? "s" : ""} from{" "}
              <span className="font-mono text-xs">{filename}</span>
            </p>
            <button
              type="button"
              onClick={useAll}
              className="text-xs px-3 py-1 bg-emerald-600 text-white rounded-full font-medium hover:bg-emerald-700"
            >
              Load All
            </button>
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="text-slate-500 hover:text-slate-700"
            >
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {expanded && (
            <div className="divide-y divide-emerald-100 max-h-64 overflow-y-auto">
              {result.items.map((item, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-2.5 hover:bg-emerald-100">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{item.name}</p>
                    {item.category && (
                      <p className="text-xs text-slate-500">{item.category}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => useItem(item)}
                    className="shrink-0 text-xs px-2.5 py-1 border border-emerald-300 text-emerald-700 rounded-full hover:bg-emerald-200"
                  >
                    Use
                  </button>
                </div>
              ))}
            </div>
          )}

          {result.warnings && result.warnings.length > 0 && (
            <div className="px-4 py-2 bg-amber-50 border-t border-amber-100">
              {result.warnings.map((w, i) => (
                <p key={i} className="text-xs text-amber-700">⚠ {w}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
