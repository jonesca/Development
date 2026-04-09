export type AccountType = 'Checking' | 'Savings' | 'Cash' | 'CreditCard';
export type TransactionType = 'Income' | 'Expense' | 'Transfer';

export interface Account {
  id: number;
  name: string;
  type: AccountType;
  balance: number;
  notes?: string;
  createdAt: string;
  envelopeCount: number;
  unallocatedTransactionCount: number;
}

export interface AccountDetail {
  id: number;
  name: string;
  type: AccountType;
  balance: number;
  notes?: string;
  createdAt: string;
  envelopes: EnvelopeSummary[];
}

export interface EnvelopeSummary {
  id: number;
  name: string;
  budgetedAmount: number;
  spent: number;
  remaining: number;
  isActive: boolean;
}

export interface Envelope {
  id: number;
  accountId: number;
  name: string;
  budgetedAmount: number;
  spent: number;
  remaining: number;
  notes?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Allocation {
  id: number;
  envelopeId: number;
  envelopeName: string;
  amount: number;
  note?: string;
}

export interface Transaction {
  id: number;
  accountId: number;
  type: TransactionType;
  amount: number;
  payee: string;
  description?: string;
  date: string;
  isReconciled: boolean;
  createdAt: string;
  allocations: Allocation[];
  allocatedAmount: number;
  isFullyAllocated: boolean;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface DashboardSummary {
  totalAccounts: number;
  totalBalance: number;
  unallocatedTransactions: number;
  accounts: AccountSummaryItem[];
}

export interface AccountSummaryItem {
  id: number;
  name: string;
  type: AccountType;
  balance: number;
  unallocatedCount: number;
  envelopes: EnvelopeBudgetItem[];
}

export interface EnvelopeBudgetItem {
  id: number;
  name: string;
  budgeted: number;
  spent: number;
  remaining: number;
}

// Request types
export interface CreateAccountRequest {
  name: string;
  type: AccountType;
  notes?: string;
}

export interface UpdateAccountRequest {
  name: string;
  type: AccountType;
  notes?: string;
}

export interface CreateEnvelopeRequest {
  name: string;
  budgetedAmount: number;
  notes?: string;
}

export interface UpdateEnvelopeRequest {
  name: string;
  budgetedAmount: number;
  notes?: string;
  isActive: boolean;
}

export interface AllocationInput {
  envelopeId: number;
  amount: number;
  note?: string;
}

export interface CreateTransactionRequest {
  type: TransactionType;
  amount: number;
  payee: string;
  description?: string;
  date: string;
  allocations?: AllocationInput[];
}

export interface UpdateTransactionRequest {
  type: TransactionType;
  amount: number;
  payee: string;
  description?: string;
  date: string;
  isReconciled: boolean;
}
