// src/services/providers/LocalProvider.ts
import { IFinanceProvider, Transaction, Category, QueryParams, ActivityLog } from '../types';

export class LocalProvider implements IFinanceProvider {
    private STORAGE_KEY = 'siska_transactions';
    private CATEGORY_KEY = 'siska_categories';
    private LOG_KEY = 'siska_logs';

    private async sleep(ms: number) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async getTransactions(params: QueryParams): Promise<Transaction[]> {
        await this.sleep(300);
        if (typeof window === 'undefined') return [];

        const data = localStorage.getItem(this.STORAGE_KEY);
        let transactions: Transaction[] = data ? JSON.parse(data) : [];

        if (params.startDate) {
            transactions = transactions.filter(t => t.date >= params.startDate!);
        }
        if (params.endDate) {
            transactions = transactions.filter(t => t.date <= params.endDate!);
        }

        return transactions;
    }

    async getTransactionById(id: string): Promise<Transaction | null> {
        const transactions = await this.getTransactions({});
        return transactions.find(t => t.id === id) || null;
    }

    async createTransaction(data: any): Promise<Transaction> {
        const transactions = await this.getTransactions({});
        const newTransaction: Transaction = {
            ...data,
            id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (typeof window !== 'undefined') {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify([...transactions, newTransaction]));
            await this.logActivity('CREATE_TRANSACTION', `Created ${data.type} of ${data.amount}`);
        }

        return newTransaction;
    }

    async updateTransaction(id: string, data: Partial<Transaction>): Promise<Transaction> {
        const transactions = await this.getTransactions({});
        const index = transactions.findIndex(t => t.id === id);
        if (index === -1) throw new Error('Transaction not found');

        const updatedTransaction = {
            ...transactions[index],
            ...data,
            updatedAt: new Date().toISOString()
        };

        transactions[index] = updatedTransaction;
        if (typeof window !== 'undefined') {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(transactions));
            await this.logActivity('UPDATE_TRANSACTION', `Updated transaction ${id}`);
        }

        return updatedTransaction;
    }

    async deleteTransaction(id: string): Promise<void> {
        const transactions = await this.getTransactions({});
        const filtered = transactions.filter(t => t.id !== id);

        if (typeof window !== 'undefined') {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
            await this.logActivity('DELETE_TRANSACTION', `Deleted transaction ${id}`);
        }
    }

    async getCategories(): Promise<Category[]> {
        if (typeof window === 'undefined') return [];
        const data = localStorage.getItem(this.CATEGORY_KEY);
        let categories: Category[] = data ? JSON.parse(data) : [];

        // If empty, initialize with some defaults
        if (categories.length === 0) {
            categories = [
                { id: 'cat1', name: 'Gaji', type: 'INCOME', icon: 'DollarSign', color: '#00D1FF', isActive: true, isSystem: true },
                { id: 'cat2', name: 'Makanan', type: 'EXPENSE', icon: 'Utensils', color: '#FF4D4D', isActive: true, isSystem: true },
                { id: 'cat3', name: 'Transportasi', type: 'EXPENSE', icon: 'Truck', color: '#FFD700', isActive: true, isSystem: true },
            ];
            localStorage.setItem(this.CATEGORY_KEY, JSON.stringify(categories));
        }
        return categories;
    }

    async createCategory(data: any): Promise<Category> {
        const categories = await this.getCategories();
        const newCategory: Category = {
            isActive: true,
            ...data,
            id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2),
        };
        if (typeof window !== 'undefined') {
            localStorage.setItem(this.CATEGORY_KEY, JSON.stringify([...categories, newCategory]));
            await this.logActivity('CREATE_CATEGORY', `Created category ${data.name}`);
        }
        return newCategory;
    }

    async updateCategory(id: string, data: Partial<Category>): Promise<Category> {
        const categories = await this.getCategories();
        const index = categories.findIndex(c => c.id === id);
        if (index === -1) throw new Error('Category not found');

        const updated = { ...categories[index], ...data };
        categories[index] = updated;

        if (typeof window !== 'undefined') {
            localStorage.setItem(this.CATEGORY_KEY, JSON.stringify(categories));
            await this.logActivity('UPDATE_CATEGORY', `Updated category ${updated.name}`);
        }
        return updated;
    }

    async deleteCategory(id: string, reassignToId?: string): Promise<void> {
        const transactions = await this.getTransactions({});
        const categories = await this.getCategories();

        const hasTransactions = transactions.some(t => t.categoryId === id);

        if (hasTransactions) {
            if (!reassignToId) {
                throw new Error('Category has existing transactions. Please reassign them first.');
            }
            // Reassign transactions
            const updatedTxs = transactions.map(t =>
                t.categoryId === id ? { ...t, categoryId: reassignToId } : t
            );
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedTxs));
        }

        const filtered = categories.filter(c => c.id !== id);
        if (typeof window !== 'undefined') {
            localStorage.setItem(this.CATEGORY_KEY, JSON.stringify(filtered));
            await this.logActivity('DELETE_CATEGORY', `Deleted category ${id}`);
        }
    }

    async getSummary(startDate: string, endDate: string) {
        const txs = await this.getTransactions({ startDate, endDate });
        const totalIncome = txs.filter(t => t.type === 'INCOME').reduce((sum, t) => sum + t.amount, 0);
        const totalExpense = txs.filter(t => t.type === 'EXPENSE').reduce((sum, t) => sum + t.amount, 0);
        return {
            totalIncome,
            totalExpense,
            balance: totalIncome - totalExpense
        };
    }

    async uploadEvidence(file: File): Promise<string> {
        return `local://evidence/${file.name}`;
    }

    async getLogs(): Promise<ActivityLog[]> {
        if (typeof window === 'undefined') return [];
        const data = localStorage.getItem(this.LOG_KEY);
        return data ? JSON.parse(data) : [];
    }

    private async logActivity(action: string, description: string) {
        const logs = await this.getLogs();
        const newLog: ActivityLog = {
            id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2),
            userId: 'local-user',
            action,
            description,
            timestamp: new Date().toISOString()
        };
        if (typeof window !== 'undefined') {
            localStorage.setItem(this.LOG_KEY, JSON.stringify([...logs, newLog]));
        }
    }
}
