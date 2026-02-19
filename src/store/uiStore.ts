import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
    id: string;
    message: string;
    type: ToastType;
    duration?: number;
}

export interface ConfirmConfig {
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    type?: 'primary' | 'danger' | 'warning' | 'success';
    onConfirm: () => Promise<void> | void;
}

interface UIState {
    toasts: Toast[];
    confirmConfig: ConfirmConfig | null;
    isConfirmLoading: boolean;

    // Actions
    addToast: (message: string, type?: ToastType, duration?: number) => void;
    removeToast: (id: string) => void;
    showConfirm: (config: ConfirmConfig) => void;
    hideConfirm: () => void;
    setConfirmLoading: (loading: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
    toasts: [],
    confirmConfig: null,
    isConfirmLoading: false,

    addToast: (message, type = 'success', duration = 3000) => {
        const id = Math.random().toString(36).substring(2, 9);
        set((state) => ({
            toasts: [...state.toasts, { id, message, type, duration }]
        }));

        if (duration !== Infinity) {
            setTimeout(() => {
                set((state) => ({
                    toasts: state.toasts.filter((t) => t.id !== id)
                }));
            }, duration);
        }
    },

    removeToast: (id) => {
        set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id)
        }));
    },

    showConfirm: (config) => {
        set({ confirmConfig: config, isConfirmLoading: false });
    },

    hideConfirm: () => {
        set({ confirmConfig: null, isConfirmLoading: false });
    },

    setConfirmLoading: (loading) => {
        set({ isConfirmLoading: loading });
    }
}));
