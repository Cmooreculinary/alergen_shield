import { POSSystem } from "./pos";

export interface ContractMenuItem {
  id: string;
  name: string;
  ingredients?: string;
  preparationNotes?: string;
  servingNotes?: string;
  category?: string;
  allergenReviewId?: string;
}

export interface ContractMenu {
  id: string;
  contractName: string;
  clientName: string;
  eventDate?: string;
  signedAt: string;
  lockedAt: string;
  source: "manual" | "pos_import" | "file_upload" | "invoice";
  posSystem?: POSSystem;
  items: ContractMenuItem[];
  notes?: string;
  status: "active" | "archived";
}

export interface InvoiceExtraction {
  vendor?: string;
  invoiceNumber?: string;
  invoiceDate?: string;
  lineItems: {
    description: string;
    quantity?: string;
    unit?: string;
    notes?: string;
  }[];
  rawText?: string;
  confidence: "High" | "Medium" | "Low";
}

export interface FileParseResult {
  type: "recipe_list" | "single_recipe" | "menu" | "ingredient_list" | "unknown";
  items: ParsedRecipeItem[];
  rawText?: string;
  warnings?: string[];
}

export interface ParsedRecipeItem {
  name: string;
  ingredients?: string;
  preparationMethod?: string;
  servingNotes?: string;
  category?: string;
}
