// src/services/types.ts

export type TransactionType = 'INCOME' | 'EXPENSE';

export interface Category {
    id: string;
    name: string;
    type: TransactionType;
    icon: string;
    color: string;
    description?: string;
    isActive: boolean;
    isSystem?: boolean;
}

export interface Transaction {
    id: string;
    userId: string;
    categoryId: string;
    type: TransactionType;
    amount: number;
    date: string;
    note: string;
    merchantName?: string;
    evidenceUrl?: string;
    createdAt: string;
    updatedAt: string;
}

export interface ActivityLog {
    id: string;
    userId: string;
    action: string;
    description: string;
    metadata?: Record<string, any>;
    timestamp: string;
}

export interface QueryParams {
    startDate?: string;
    endDate?: string;
    categoryId?: string;
    limit?: number;
    offset?: number;
}

export interface IFinanceProvider {
    getTransactions(params: QueryParams): Promise<Transaction[]>;
    getTransactionById(id: string): Promise<Transaction | null>;
    createTransaction(data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<Transaction>;
    updateTransaction(id: string, data: Partial<Transaction>): Promise<Transaction>;
    deleteTransaction(id: string): Promise<void>;

    getCategories(): Promise<Category[]>;
    createCategory(data: Omit<Category, 'id'>): Promise<Category>;
    updateCategory(id: string, data: Partial<Category>): Promise<Category>;
    deleteCategory(id: string, reassignToId?: string): Promise<void>;

    getSummary(startDate: string, endDate: string): Promise<{
        totalIncome: number;
        totalExpense: number;
        balance: number;
    }>;

    uploadEvidence(file: File): Promise<string>;
    getLogs(): Promise<ActivityLog[]>;
}
