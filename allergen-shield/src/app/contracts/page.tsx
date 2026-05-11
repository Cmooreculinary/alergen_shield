"use client";

import { useRouter } from "next/navigation";
import ContractMenuManager from "@/components/ContractMenuManager";
import { ContractMenuItem } from "@/types/contract";

export default function ContractsPage() {
  const router = useRouter();

  const handleRunReview = (item: ContractMenuItem, contractName: string) => {
    // Encode the item into URL params so the main page can pre-fill the form
    const params = new URLSearchParams({
      name: item.name,
      ingredients: item.ingredients || "",
      prep: item.preparationNotes || "",
      serving: item.servingNotes || "",
      source: contractName,
    });
    router.push(`/?${params.toString()}`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <ContractMenuManager
        onRunReview={handleRunReview}
      />
    </div>
  );
}
