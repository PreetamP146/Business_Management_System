export interface Business { id: number; code: string; name: string; kind: string; tagline: string }

export interface InvoiceItem { id?: number; description: string; quantity: number; unit: string; rate: number; amount?: number }
export interface Invoice {
  id: number; business_id: number; business?: Business; type: 'sale' | 'purchase'; invoice_no: string;
  party_name: string; category: string; issue_date: string; due_date: string | null; gst_percent: number;
  subtotal: number; tax: number; total: number; status: 'unpaid' | 'paid' | 'cancelled'; paid_on: string | null;
  notes: string; items?: InvoiceItem[];
}
export interface Investment {
  id: number; business_id: number; business?: Business; title: string; category: string; amount: number;
  invested_on: string; source: string; notes: string;
}
export interface LoanPayment { id: number; loan_id: number; paid_on: string; principal_paid: number; interest_paid: number; notes: string }
export interface Loan {
  id: number; business_id: number | null; business?: Business; lender: string; loan_type: string; principal: number;
  interest_rate: number; tenure_months: number; emi: number; start_date: string; status: 'active' | 'closed'; notes: string;
  payments?: LoanPayment[]; principal_paid: number; interest_paid: number; outstanding: number;
}
export interface SchemeReceipt { id: number; scheme_id: number; received_on: string; amount: number; reference: string }
export interface Scheme {
  id: number; business_id: number | null; business?: Business; name: string; department: string; scheme_type: string;
  application_no: string; applied_on: string | null; amount_sanctioned: number; status: string; notes: string;
  receipts?: SchemeReceipt[]; amount_received: number; pending: number;
}
export interface Doc {
  id: number; business_id: number | null; business?: Business; title: string; category: string; file_name: string;
  mime_type: string; size_bytes: number; expiry_date: string | null; notes: string; created_at: string;
}

export interface Totals { revenue: number; expenses: number; profit: number; margin: number }
export interface MonthPoint { month: string; revenue: number; expenses: number; profit: number }
export interface CategoryRow { category: string; amount: number }
export interface BusinessRow { business_id: number; name: string; kind: string; revenue: number; expenses: number; profit: number; invested: number }
export interface PnL {
  totals: Totals; revenue_by_category: CategoryRow[]; expenses_by_category: CategoryRow[];
  monthly: MonthPoint[]; businesses: BusinessRow[];
}
export interface DashboardData extends PnL {
  total_invested: number; loan_outstanding: number; loan_principal: number; scheme_sanctioned: number; scheme_received: number;
  receivable: number; payable: number; roi: number;
  expiring_docs: { id: number; title: string; category: string; expiry_date: string }[];
  recent_invoices: { id: number; invoice_no: string; type: string; party_name: string; total: number; status: string; issue_date: string; business: string }[];
}
