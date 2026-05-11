"use client";

import { useState, useEffect, useRef, DragEvent } from "react";
import {
  FileText, Lock, Archive, Trash2, ChevronDown, ChevronUp,
  Plus, Calendar, User, Loader2, CheckCircle2, XCircle, ShieldCheck
} from "lucide-react";
import { ContractMenu, ContractMenuItem, ParsedRecipeItem } from "@/types/contract";
import {
  loadContracts, addContract, archiveContract,
  deleteContract, generateContractId
} from "@/lib/contractManager";

interface ContractMenuManagerProps {
  /** Called when user wants to run allergen review on a specific contract item */
  onRunReview: (item: ContractMenuItem, contractName: string) => void;
  /** Called when items should be pre-loaded into the main form */
  onLoadItems?: (items: ParsedRecipeItem[]) => void;
}

export default function ContractMenuManager({ onRunReview, onLoadItems }: ContractMenuManagerProps) {
  const [contracts, setContracts] = useState<ContractMenu[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // New contract form state
  const [newContract, setNewContract] = useState({
    contractName: "",
    clientName: "",
    eventDate: "",
    notes: "",
  });

  useEffect(() => {
    setContracts(loadContracts());
  }, []);

  const refresh = () => setContracts(loadContracts());

  // --- Manual new contract (empty) ---
  const createManual = () => {
    if (!newContract.contractName.trim()) return;
    const contract: ContractMenu = {
      id: generateContractId(),
      contractName: newContract.contractName,
      clientName: newContract.clientName,
      eventDate: newContract.eventDate,
      signedAt: new Date().toISOString(),
      lockedAt: new Date().toISOString(),
      source: "manual",
      items: [],
      notes: newContract.notes,
      status: "active",
    };
    addContract(contract);
    setNewContract({ contractName: "", clientName: "", eventDate: "", notes: "" });
    setShowNewForm(false);
    refresh();
  };

  // --- From contract file upload ---
  const handleContractFile = async (file: File) => {
    setIsUploading(true);
    setUploadError(null);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/contract", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to process contract.");

      const contract: ContractMenu = {
        id: generateContractId(),
        contractName: data.contractName || file.name.replace(/\.[^.]+$/, ""),
        clientName: data.clientName || "",
        eventDate: data.eventDate || "",
        signedAt: new Date().toISOString(),
        lockedAt: new Date().toISOString(),
        source: "file_upload",
        items: (data.items as ContractMenuItem[]) || [],
        status: "active",
      };
      addContract(contract);
      refresh();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setIsUploading(false);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleContractFile(file);
  };

  const handleArchive = (id: string) => {
    archiveContract(id);
    refresh();
  };
  const handleDelete = (id: string) => {
    deleteContract(id);
    if (expandedId === id) setExpandedId(null);
    refresh();
  };

  const sourceLabel: Record<ContractMenu["source"], string> = {
    manual: "Manual",
    pos_import: "POS Import",
    file_upload: "File Upload",
    invoice: "Invoice",
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Lock className="w-5 h-5 text-slate-600" />
            Contract Menus
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Lock a menu at contract signing. Use it as the allergen review worksheet.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewForm((v) => !v)}
          className="flex items-center gap-1.5 text-sm px-4 py-2 bg-slate-800 text-white rounded-xl font-medium hover:bg-slate-700"
        >
          <Plus className="w-4 h-4" />
          New Contract
        </button>
      </div>

      {/* Upload contract document */}
      <div
        onDragOver={(e) => { e.preventDefault(); }}
        onDrop={onDrop}
        onClick={() => !isUploading && inputRef.current?.click()}
        className="border-2 border-dashed border-slate-200 rounded-xl p-5 flex flex-col items-center text-center cursor-pointer hover:border-slate-400 hover:bg-slate-50 transition-colors"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.docx"
          className="sr-only"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleContractFile(f); }}
        />
        {isUploading ? (
          <Loader2 className="w-6 h-6 text-blue-500 animate-spin mb-1" />
        ) : (
          <FileText className="w-6 h-6 text-slate-400 mb-1" />
        )}
        <p className="text-sm font-medium text-slate-700">
          {isUploading ? "Extracting contract menu…" : "Upload a signed contract to extract & lock its menu"}
        </p>
        <p className="text-xs text-slate-400 mt-0.5">PDF, DOCX, JPG, PNG — Claude extracts the menu items</p>
      </div>

      {uploadError && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <p className="text-red-700 text-sm">{uploadError}</p>
        </div>
      )}

      {/* New contract form */}
      {showNewForm && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
          <p className="text-sm font-semibold text-slate-700">New Contract Details</p>
          <input
            type="text"
            placeholder="Contract or event name *"
            value={newContract.contractName}
            onChange={(e) => setNewContract((p) => ({ ...p, contractName: e.target.value }))}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Client name"
              value={newContract.clientName}
              onChange={(e) => setNewContract((p) => ({ ...p, clientName: e.target.value }))}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="date"
              value={newContract.eventDate}
              onChange={(e) => setNewContract((p) => ({ ...p, eventDate: e.target.value }))}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <textarea
            placeholder="Notes (optional)"
            value={newContract.notes}
            onChange={(e) => setNewContract((p) => ({ ...p, notes: e.target.value }))}
            rows={2}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={createManual}
              className="px-4 py-2 bg-slate-800 text-white text-sm rounded-lg font-medium hover:bg-slate-700"
            >
              Create & Lock Menu
            </button>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 text-sm rounded-lg hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Contract list */}
      {contracts.length === 0 ? (
        <div className="text-center py-8 text-slate-400">
          <Lock className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No contracts yet. Upload a signed contract or create one manually.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {contracts.map((contract) => (
            <ContractCard
              key={contract.id}
              contract={contract}
              expanded={expandedId === contract.id}
              onToggle={() => setExpandedId((id) => id === contract.id ? null : contract.id)}
              onRunReview={onRunReview}
              onLoadItems={onLoadItems}
              onArchive={() => handleArchive(contract.id)}
              onDelete={() => handleDelete(contract.id)}
              sourceLabel={sourceLabel}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ContractCard({
  contract, expanded, onToggle, onRunReview, onLoadItems, onArchive, onDelete, sourceLabel
}: {
  contract: ContractMenu;
  expanded: boolean;
  onToggle: () => void;
  onRunReview: (item: ContractMenuItem, contractName: string) => void;
  onLoadItems?: (items: ParsedRecipeItem[]) => void;
  onArchive: () => void;
  onDelete: () => void;
  sourceLabel: Record<ContractMenu["source"], string>;
}) {
  return (
    <div className={`border rounded-xl overflow-hidden transition-colors ${
      contract.status === "archived" ? "border-slate-200 bg-slate-50 opacity-60" : "border-slate-200 bg-white"
    }`}>
      {/* Card header */}
      <div className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-slate-50" onClick={onToggle}>
        <Lock className={`w-4 h-4 shrink-0 ${contract.status === "active" ? "text-emerald-600" : "text-slate-400"}`} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-800 truncate">{contract.contractName}</p>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            {contract.clientName && (
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <User className="w-3 h-3" />{contract.clientName}
              </span>
            )}
            {contract.eventDate && (
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <Calendar className="w-3 h-3" />{contract.eventDate}
              </span>
            )}
            <span className="text-xs text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
              {sourceLabel[contract.source]}
            </span>
            <span className="text-xs text-slate-400">
              {contract.items.length} item{contract.items.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {contract.status === "active" && onLoadItems && contract.items.length > 0 && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onLoadItems(contract.items.map(i => ({
                name: i.name, ingredients: i.ingredients || "", preparationMethod: i.preparationNotes || "",
                servingNotes: i.servingNotes || "", category: i.category || ""
              }))); }}
              className="text-xs px-2.5 py-1 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-100"
            >
              Load All
            </button>
          )}
          {contract.status === "active" && (
            <button type="button" onClick={(e) => { e.stopPropagation(); onArchive(); }}
              className="text-slate-400 hover:text-amber-500 p-1" title="Archive">
              <Archive className="w-4 h-4" />
            </button>
          )}
          <button type="button" onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="text-slate-400 hover:text-red-500 p-1" title="Delete">
            <Trash2 className="w-4 h-4" />
          </button>
          {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </div>
      </div>

      {/* Expanded item list */}
      {expanded && (
        <div className="border-t border-slate-100">
          {contract.items.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">
              No items. Use a file upload or POS import to add menu items.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
              {contract.items.map((item) => (
                <div key={item.id} className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800">{item.name}</p>
                    {item.category && (
                      <p className="text-xs text-slate-400">{item.category}</p>
                    )}
                    {item.ingredients && (
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{item.ingredients}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onRunReview(item, contract.contractName)}
                    className="shrink-0 flex items-center gap-1.5 text-xs px-2.5 py-1.5 bg-slate-800 text-white rounded-lg hover:bg-slate-700 font-medium"
                  >
                    <ShieldCheck className="w-3 h-3" />
                    Review
                  </button>
                </div>
              ))}
            </div>
          )}
          {contract.notes && (
            <div className="px-4 py-3 bg-amber-50 border-t border-amber-100">
              <p className="text-xs text-amber-700">{contract.notes}</p>
            </div>
          )}
          <div className="px-4 py-2 bg-slate-50 border-t border-slate-100">
            <p className="text-xs text-slate-400">
              Locked {new Date(contract.lockedAt).toLocaleString()} · Source: {sourceLabel[contract.source]}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
