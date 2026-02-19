// src/store/financeStore.ts
import { create } from 'zustand';
import { Transaction, Category, IFinanceProvider } from '../services/types';
import { LocalProvider } from '../services/providers/LocalProvider';

// In a real app, we would inject the provider based on environment
const provider: IFinanceProvider = new LocalProvider();

interface FinanceState {
    transactions: Transaction[];
    categories: Category[];
    isLoading: boolean;
    error: string | null;

    // Actions
    fetchTransactions: (params?: any) => Promise<void>;
    addTransaction: (tx: any) => Promise<void>;
    updateTransaction: (id: string, data: Partial<Transaction>) => Promise<void>;
    deleteTransaction: (id: string) => Promise<void>;
    fetchCategories: () => Promise<void>;
    addCategory: (data: Omit<Category, 'id'>) => Promise<void>;
    updateCategory: (id: string, data: Partial<Category>) => Promise<void>;
    deleteCategory: (id: string, reassignToId?: string) => Promise<void>;
}

export const useFinanceStore = create<FinanceState>((set, get) => ({
    transactions: [],
    categories: [],
    isLoading: false,
    error: null,

    fetchTransactions: async (params) => {
        set({ isLoading: true });
        try {
            const transactions = await provider.getTransactions(params);
            set({ transactions, isLoading: false });
        } catch (error) {
            set({ error: (error as Error).message, isLoading: false });
        }
    },

    addTransaction: async (data) => {
        set({ isLoading: true });
        try {
            const newTx = await provider.createTransaction(data);
            set((state) => ({
                transactions: [newTx, ...state.transactions],
                isLoading: false
            }));
        } catch (error) {
            set({ error: (error as Error).message, isLoading: false });
        }
    },

    updateTransaction: async (id, data) => {
        set({ isLoading: true });
        try {
            const updatedTx = await provider.updateTransaction(id, data);
            set((state) => ({
                transactions: state.transactions.map(t => t.id === id ? updatedTx : t),
                isLoading: false
            }));
        } catch (error) {
            set({ error: (error as Error).message, isLoading: false });
        }
    },

    deleteTransaction: async (id) => {
        set({ isLoading: true });
        try {
            await provider.deleteTransaction(id);
            set((state) => ({
                transactions: state.transactions.filter(t => t.id !== id),
                isLoading: false
            }));
        } catch (error) {
            set({ error: (error as Error).message, isLoading: false });
        }
    },

    fetchCategories: async () => {
        try {
            const categories = await provider.getCategories();
            set({ categories });
        } catch (error) {
            console.error('Failed to fetch categories');
        }
    },

    addCategory: async (data) => {
        set({ isLoading: true });
        try {
            const newCat = await provider.createCategory(data);
            set((state) => ({
                categories: [...state.categories, newCat],
                isLoading: false
            }));
        } catch (error) {
            set({ error: (error as Error).message, isLoading: false });
        }
    },

    updateCategory: async (id, data) => {
        set({ isLoading: true });
        try {
            const updatedCat = await provider.updateCategory(id, data);
            set((state) => ({
                categories: state.categories.map(c => c.id === id ? updatedCat : c),
                isLoading: false
            }));
        } catch (error) {
            set({ error: (error as Error).message, isLoading: false });
        }
    },

    deleteCategory: async (id, reassignToId) => {
        set({ isLoading: true });
        try {
            await provider.deleteCategory(id, reassignToId);
            const categories = await provider.getCategories(); // Refresh both to be safe
            const transactions = await provider.getTransactions({});
            set({ categories, transactions, isLoading: false });
        } catch (error) {
            set({ error: (error as Error).message, isLoading: false });
            throw error;
        }
    }
}));
