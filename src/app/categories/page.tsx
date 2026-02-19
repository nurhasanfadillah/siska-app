"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useFinanceStore } from '@/store/financeStore';
import { GlassCard } from '@/components/ui/GlassCard';
import { Modal } from '@/components/ui/Modal';
import { CategoryForm } from '@/components/finance/CategoryForm';
import styles from './page.module.css';
import {
    ArrowLeft, Plus, Edit2, Trash2,
    Settings, CheckCircle2, XCircle, Grid
} from 'lucide-react';
import Link from 'next/link';
import { Category } from '@/services/types';

import { useUIStore } from '@/store/uiStore';

export default function CategoryManagement() {
    const { categories, fetchCategories, deleteCategory, isLoading } = useFinanceStore();
    const { addToast, showConfirm } = useUIStore();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
    const [filterType, setFilterType] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const filteredCategories = useMemo(() => {
        return categories.filter(cat =>
            filterType === 'ALL' || cat.type === filterType
        );
    }, [categories, filterType]);

    const handleDelete = (cat: Category) => {
        showConfirm({
            title: 'Hapus Kategori?',
            message: `Apakah Anda yakin ingin menghapus kategori "${cat.name}"? Pastikan tidak ada transaksi yang tertaut jika Anda tidak melakukan penugasan ulang.`,
            confirmLabel: 'Ya, Hapus',
            type: 'warning',
            onConfirm: async () => {
                try {
                    await deleteCategory(cat.id);
                    addToast(`Kategori "${cat.name}" berhasil dihapus.`, 'success');
                } catch (error: any) {
                    addToast(error.message || 'Gagal menghapus kategori.', 'error');
                }
            }
        });
    };

    const handleEdit = (cat: Category) => {
        setSelectedCategory(cat);
        setIsModalOpen(true);
    };

    return (
        <main className={styles.main}>
            <Modal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedCategory(null);
                }}
                title={selectedCategory ? "Ubah Kategori" : "Kategori Baru"}
            >
                <CategoryForm
                    initialData={selectedCategory || undefined}
                    onSuccess={() => {
                        setIsModalOpen(false);
                        setSelectedCategory(null);
                    }}
                />
            </Modal>

            <header className={styles.header}>
                <div className={styles.nav}>
                    <Link href="/" className={styles.backBtn}>
                        <ArrowLeft size={20} />
                        <span>Dashboard</span>
                    </Link>
                    <h1 className={styles.title}>Manajemen Kategori</h1>
                </div>
                <button className={styles.addBtn} onClick={() => setIsModalOpen(true)}>
                    <Plus size={18} />
                    Tambah Kategori
                </button>
            </header>

            <div className={styles.tabs}>
                {['ALL', 'INCOME', 'EXPENSE'].map(type => (
                    <button
                        key={type}
                        className={`${styles.tab} ${filterType === type ? styles.activeTab : ''}`}
                        onClick={() => setFilterType(type as any)}
                    >
                        {type === 'ALL' ? 'Semua' : type === 'INCOME' ? 'Pemasukan' : 'Pengeluaran'}
                    </button>
                ))}
            </div>

            <div className={styles.grid}>
                {filteredCategories.length === 0 ? (
                    <div className={styles.empty}>Belum ada kategori.</div>
                ) : (
                    filteredCategories.map(cat => (
                        <GlassCard key={cat.id} className={styles.card}>
                            <div className={styles.cardInfo}>
                                <div
                                    className={styles.iconBox}
                                    style={{ background: `${cat.color}20`, color: cat.color }}
                                >
                                    <Grid size={24} />
                                </div>
                                <div className={styles.meta}>
                                    <div className={styles.nameRow}>
                                        <h3>{cat.name}</h3>
                                        {cat.isActive ? (
                                            <CheckCircle2 size={14} className={styles.activeIcon} />
                                        ) : (
                                            <XCircle size={14} className={styles.inactiveIcon} />
                                        )}
                                    </div>
                                    <p className={styles.typeLabel}>{cat.type === 'INCOME' ? 'Pemasukan' : 'Pengeluaran'}</p>
                                </div>
                            </div>

                            <div className={styles.actions}>
                                <button className={styles.actionBtn} onClick={() => handleEdit(cat)}>
                                    <Edit2 size={16} />
                                </button>
                                <button className={styles.actionBtn} onClick={() => handleDelete(cat)}>
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </GlassCard>
                    ))
                )}
            </div>
        </main>
    );
}
