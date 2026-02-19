"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, HelpCircle, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import styles from './ConfirmDialog.module.css';

const icons = {
    primary: <HelpCircle className={styles.primaryIcon} size={32} />,
    danger: <AlertCircle className={styles.dangerIcon} size={32} />,
    warning: <AlertTriangle className={styles.warningIcon} size={32} />,
    success: <CheckCircle2 className={styles.successIcon} size={32} />,
};

export const ConfirmDialog = () => {
    const { confirmConfig, hideConfirm, isConfirmLoading, setConfirmLoading } = useUIStore();

    if (!confirmConfig) return null;

    const { title, message, confirmLabel, cancelLabel, type = 'primary', onConfirm } = confirmConfig;

    const handleConfirm = async () => {
        setConfirmLoading(true);
        try {
            await onConfirm();
            hideConfirm();
        } catch (error) {
            console.error('Action failed:', error);
            setConfirmLoading(false);
        }
    };

    return (
        <AnimatePresence>
            <div className={styles.overlay} onClick={hideConfirm}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className={styles.dialog}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className={styles.header}>
                        <div className={`${styles.iconWrapper} ${styles[type]}`}>
                            {icons[type]}
                        </div>
                        <div className={styles.titleArea}>
                            <h3>{title}</h3>
                            <p>{message}</p>
                        </div>
                    </div>

                    <div className={styles.footer}>
                        <button
                            className={styles.cancelBtn}
                            onClick={hideConfirm}
                            disabled={isConfirmLoading}
                        >
                            {cancelLabel || 'Batal'}
                        </button>
                        <button
                            className={`${styles.confirmBtn} ${styles[type + 'Btn']}`}
                            onClick={handleConfirm}
                            disabled={isConfirmLoading}
                        >
                            {isConfirmLoading ? (
                                <span className={styles.spinner} />
                            ) : (
                                confirmLabel || 'Lanjutkan'
                            )}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};
