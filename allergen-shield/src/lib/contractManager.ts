"use client";

import { ContractMenu } from "@/types/contract";

const STORAGE_KEY = "allergen_shield_contracts";

export function loadContracts(): ContractMenu[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveContracts(contracts: ContractMenu[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contracts));
}

export function addContract(contract: ContractMenu): void {
  const existing = loadContracts();
  saveContracts([contract, ...existing]);
}

export function archiveContract(id: string): void {
  const contracts = loadContracts().map((c) =>
    c.id === id ? { ...c, status: "archived" as const } : c
  );
  saveContracts(contracts);
}

export function deleteContract(id: string): void {
  saveContracts(loadContracts().filter((c) => c.id !== id));
}

export function getContract(id: string): ContractMenu | undefined {
  return loadContracts().find((c) => c.id === id);
}

export function generateContractId(): string {
  return `contract-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
