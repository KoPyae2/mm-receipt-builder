import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { zustandMMKVStorage } from "@/storage/mmkv";
import type { Customer } from "@/types";
import { generateId } from "@/lib/id";

interface CustomerState {
  customers: Customer[];
  addCustomer: (data: Omit<Customer, "id" | "createdAt">) => Customer;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  archiveCustomer: (id: string) => void;
  searchCustomers: (query: string) => Customer[];
  getCustomerById: (id: string) => Customer | undefined;
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set, get) => ({
      customers: [],

      addCustomer: (data) => {
        const customer: Customer = {
          ...data,
          id: generateId(),
          createdAt: new Date().toISOString(),
          isArchived: false,
        };
        set((state) => ({
          customers: [...state.customers, customer],
        }));
        return customer;
      },

      updateCustomer: (id, updates) =>
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === id ? { ...c, ...updates } : c,
          ),
        })),

      deleteCustomer: (id) =>
        set((state) => ({
          customers: state.customers.filter((c) => c.id !== id),
        })),

      archiveCustomer: (id) =>
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === id ? { ...c, isArchived: true } : c,
          ),
        })),

      searchCustomers: (query) => {
        const q = query.toLowerCase();
        return get().customers.filter(
          (c) =>
            !c.isArchived &&
            (c.name.toLowerCase().includes(q) ||
              c.phone.includes(query)),
        );
      },

      getCustomerById: (id) =>
        get().customers.find((c) => c.id === id),
    }),
    {
      name: "customer-store",
      storage: createJSONStorage(() => zustandMMKVStorage),
      version: 1,
      migrate: (persistedState: unknown, _version: number) => {
        return persistedState as CustomerState;
      },
    },
  ),
);
