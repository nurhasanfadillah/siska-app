"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useUIStore, ToastType } from '@/store/uiStore';
import styles from './Toast.module.css';

const icons: Record<ToastType, React.ReactNode> = {
    success: <CheckCircle className={styles.successIcon} size={20} />,
    error: <AlertCircle className={styles.errorIcon} size={20} />,
    warning: <AlertTriangle className={styles.warningIcon} size={20} />,
    info: <Info className={styles.infoIcon} size={20} />,
};

export const ToastContainer = () => {
    const { toasts, removeToast } = useUIStore();

    return (
        <div className={styles.container}>
            <AnimatePresence>
                {toasts.map((toast) => (
                    <motion.div
                        key={toast.id}
                        initial={{ opacity: 0, x: 50, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 20, scale: 0.9 }}
                        className={`${styles.toast} ${styles[toast.type]}`}
                    >
                        <div className={styles.content}>
                            {icons[toast.type]}
                            <p className={styles.message}>{toast.message}</p>
                        </div>
                        <button onClick={() => removeToast(toast.id)} className={styles.closeBtn}>
                            <X size={16} />
                        </button>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};
