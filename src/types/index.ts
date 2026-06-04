export type PaymentMethod = "cash" | "kpay" | "wavepay" | "bank_transfer";

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address?: string;
  createdAt: string;
  isArchived: boolean;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string | null;
  customerSnapshot: {
    name: string;
    phone: string;
    address?: string;
  };
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  notes?: string;
  issuedAt: string;
  status: "paid" | "unpaid" | "cancelled";
}

export interface BusinessProfile {
  name: string;
  phone: string;
  address?: string;
  logoUri?: string;
  socialMedia?: string;
}

export type Locale = "en" | "my";
