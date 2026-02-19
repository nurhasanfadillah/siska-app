"use client";

import { useEffect } from 'react';
import { useUIStore } from '@/store/uiStore';

export const ConnectivityListener = () => {
    const { addToast } = useUIStore();

    useEffect(() => {
        const handleOnline = () => {
            addToast('Anda kembali online. Sinkronisasi data dimulai...', 'success');
        };

        const handleOffline = () => {
            addToast('Koneksi terputus. Mode offline aktif (Lokal)', 'warning', 5000);
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [addToast]);

    return null;
};
