import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { zustandMMKVStorage } from "@/storage/mmkv";
import type { Invoice } from "@/types";
import { generateId } from "@/lib/id";

interface InvoiceState {
  invoices: Invoice[];
  nextInvoiceNumber: number;
  addInvoice: (invoice: Omit<Invoice, "id" | "invoiceNumber" | "issuedAt">) => Invoice;
  updateInvoice: (id: string, updates: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  getInvoiceById: (id: string) => Invoice | undefined;
}

function generateInvoiceNumber(counter: number): string {
  return `INV-${String(counter).padStart(4, "0")}`;
}

export const useInvoiceStore = create<InvoiceState>()(
  persist(
    (set, get) => ({
      invoices: [],
      nextInvoiceNumber: 1,

      addInvoice: (data) => {
        const state = get();
        const invoiceNumber = generateInvoiceNumber(state.nextInvoiceNumber);
        const invoice: Invoice = {
          ...data,
          id: generateId(),
          invoiceNumber,
          issuedAt: new Date().toISOString(),
        };
        set({
          invoices: [...state.invoices, invoice],
          nextInvoiceNumber: state.nextInvoiceNumber + 1,
        });
        return invoice;
      },

      updateInvoice: (id, updates) =>
        set((state) => ({
          invoices: state.invoices.map((inv) =>
            inv.id === id ? { ...inv, ...updates } : inv,
          ),
        })),

      deleteInvoice: (id) =>
        set((state) => ({
          invoices: state.invoices.filter((inv) => inv.id !== id),
        })),

      getInvoiceById: (id) => get().invoices.find((inv) => inv.id === id),
    }),
    {
      name: "invoice-store",
      storage: createJSONStorage(() => zustandMMKVStorage),
      version: 1,
      migrate: (persistedState: unknown, _version: number) => {
        return persistedState as InvoiceState;
      },
    },
  ),
);
