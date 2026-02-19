"use client";

import React, { useState, useMemo } from 'react';
import { SummaryCards } from '@/components/finance/SummaryCards';
import { GlassCard } from '@/components/ui/GlassCard';
import { Modal } from '@/components/ui/Modal';
import { TransactionForm } from '@/components/finance/TransactionForm';
import styles from './page.module.css';
import { RotateCcw, Search, Bell, User, Plus, Grid } from 'lucide-react';
import Link from 'next/link';
import { useFinanceStore } from '@/store/financeStore';
import { useUIStore } from '@/store/uiStore';
import { formatCurrency } from '@/utils/formatters';
import { Transaction } from '@/services/types';

export default function Dashboard() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const { fetchTransactions, fetchCategories, transactions, isLoading } = useFinanceStore();
    const { showConfirm, addToast } = useUIStore();

    const handleReset = () => {
        showConfirm({
            title: 'Hapus Seluruh Data?',
            message: 'Tindakan ini akan menghapus semua kategori dan transaksi yang telah Anda buat. Data tidak dapat dikembalikan.',
            confirmLabel: 'Ya, Reset Semua',
            type: 'danger',
            onConfirm: async () => {
                try {
                    localStorage.clear();
                    window.location.reload();
                    addToast('Seluruh data berhasil dihapus.', 'success');
                } catch (error) {
                    addToast('Gagal mereset data.', 'error');
                }
            }
        });
    };

    React.useEffect(() => {
        fetchTransactions();
        fetchCategories();
    }, [fetchTransactions, fetchCategories]);

    // Calculate real data for the chart (Last 7 days)
    const chartData = useMemo(() => {
        const last7Days = Array.from({ length: 7 }).map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return d.toISOString().split('T')[0];
        });

        const dailyTotals = last7Days.map(date => {
            const dayTxs = transactions.filter((t: Transaction) => t.date === date);
            const income = dayTxs.filter((t: Transaction) => t.type === 'INCOME').reduce((sum: number, t: Transaction) => sum + t.amount, 0);
            const expense = dayTxs.filter((t: Transaction) => t.type === 'EXPENSE').reduce((sum: number, t: Transaction) => sum + t.amount, 0);
            return { date, total: income + expense };
        });

        const max = Math.max(...dailyTotals.map(d => d.total), 1);
        return dailyTotals.map(d => ({
            ...d,
            height: Math.max((d.total / max) * 100, 5)
        }));
    }, [transactions]);

    // Filter and slice transactions for "Recent" section
    const recentTransactions = useMemo(() => {
        return transactions
            .filter((tx: Transaction) => (tx.note || '').toLowerCase().includes(searchTerm.toLowerCase()))
            .slice(-5)
            .reverse();
    }, [transactions, searchTerm]);

    return (
        <main className={styles.main}>
            {/* Loading Overlay */}
            {isLoading && (
                <div className={styles.loadingOverlay}>
                    <div className={styles.spinner}></div>
                    <p>Memuat data keuangan...</p>
                </div>
            )}

            {/* Transaction Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Catat Transaksi"
            >
                <TransactionForm onSuccess={() => setIsModalOpen(false)} />
            </Modal>

            {/* Header */}
            <header className={styles.header}>
                <div className={styles.welcome}>
                    <h1>Halo, <span className={styles.gradientText}>Siska Assistant</span></h1>
                    <p>Kelola keuangan bisnis Anda dengan cerdas hari ini.</p>
                </div>

                <div className={styles.actions}>
                    <div className={styles.searchBox}>
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Cari transaksi..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Link href="/categories" className={styles.iconBtn} title="Kelola Kategori">
                        <Grid size={20} />
                    </Link>
                    <button className={styles.iconBtn} onClick={handleReset} title="Reset Data">
                        <RotateCcw size={20} />
                    </button>
                    <button className={styles.iconBtn}><Bell size={20} /></button>
                    <button className={styles.profileBtn}><User size={20} /></button>
                </div>
            </header>

            {/* Summary Stats */}
            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2>Ringkasan Statistik</h2>
                    <button className={styles.addBtn} onClick={() => setIsModalOpen(true)}>
                        <Plus size={18} />
                        Transaksi Baru
                    </button>
                </div>
                <SummaryCards />
            </section>

            {/* Main Content Grid */}
            <div className={styles.contentGrid}>
                {/* Chart Section */}
                <section className={styles.chartSection}>
                    <GlassCard className={styles.fullHeight}>
                        <div className={styles.cardHeader}>
                            <h3>Arus Kas</h3>
                            <select className={styles.select}>
                                <option>7 Hari Terakhir</option>
                                <option>30 Hari Terakhir</option>
                            </select>
                        </div>
                        <div className={styles.chartPlaceholder}>
                            {/* This is where a real chart would go */}
                            <div className={styles.mockChart}>
                                {chartData.map((item, i) => (
                                    <div
                                        key={i}
                                        className={styles.bar}
                                        style={{ height: `${item.height}%`, opacity: 0.2 + (i / 10) }}
                                        title={`${item.date}: ${formatCurrency(item.total)}`}
                                    />
                                ))}
                            </div>
                            <p className={styles.chartLabel}>Visualisasi Data Real-time</p>
                        </div>
                    </GlassCard>
                </section>

                {/* Recent Transactions */}
                <section className={styles.recentSection}>
                    <GlassCard className={styles.fullHeight}>
                        <div className={styles.cardHeader}>
                            <h3>Transaksi Terbaru</h3>
                            <Link href="/transactions" className={styles.linkBtn}>Lihat Semua</Link>
                        </div>
                        <div className={styles.txList}>
                            {recentTransactions.length === 0 ? (
                                <p className={styles.emptyText}>Belum ada transaksi.</p>
                            ) : (
                                recentTransactions.map((tx, idx) => (
                                    <div key={idx} className={styles.txItem}>
                                        <div className={styles.txInfo}>
                                            <p className={styles.txName}>{tx.note || 'Tanpa Catatan'}</p>
                                            <span className={styles.txCat}>{tx.date}</span>
                                        </div>
                                        <p className={tx.type === 'INCOME' ? styles.incomeText : styles.expenseText}>
                                            {tx.type === 'INCOME' ? '+' : '-'}{formatCurrency(tx.amount)}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </GlassCard>
                </section>
            </div>
        </main>
    );
}
