"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useFinanceStore } from '@/store/financeStore';
import { GlassCard } from '@/components/ui/GlassCard';
import { Modal } from '@/components/ui/Modal';
import { TransactionForm } from '@/components/finance/TransactionForm';
import { formatCurrency } from '@/utils/formatters';
import styles from './page.module.css';
import {
    ArrowLeft, Search, Filter, ArrowUpDown,
    MoreHorizontal, Download, Edit2, Trash2, Eye
} from 'lucide-react';
import Link from 'next/link';

import { Transaction } from '@/services/types';
import { exportToPDF, exportToExcel } from '@/utils/exporters';

import { useUIStore } from '@/store/uiStore';

export default function AllTransactions() {
    const { transactions, fetchTransactions, fetchCategories, deleteTransaction, categories, isLoading } = useFinanceStore();
    const { addToast, showConfirm } = useUIStore();

    // ... filters ...
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
    const [amountRange, setAmountRange] = useState({ min: '', max: '' });
    const [showFilters, setShowFilters] = useState(false);

    // Sorting State
    const [sortConfig, setSortConfig] = useState<{ key: 'date' | 'amount'; direction: 'asc' | 'desc' }>({
        key: 'date',
        direction: 'desc'
    });

    // Modals State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

    useEffect(() => {
        fetchTransactions();
        fetchCategories();
    }, [fetchTransactions, fetchCategories]);

    // Enhanced Filtering & Sorting Logic
    const filteredTransactions = useMemo(() => {
        let result = transactions.filter(tx => {
            const matchesSearch = (tx.note || '').toLowerCase().includes(searchTerm.toLowerCase());
            const matchesType = filterType === 'ALL' || tx.type === filterType;
            const matchesCategory = selectedCategory === 'ALL' || tx.categoryId === selectedCategory;

            // Date Filter
            const matchesDate = (!dateRange.start || tx.date >= dateRange.start) &&
                (!dateRange.end || tx.date <= dateRange.end);

            // Amount Filter
            const matchesAmount = (!amountRange.min || tx.amount >= Number(amountRange.min)) &&
                (!amountRange.max || tx.amount <= Number(amountRange.max));

            return matchesSearch && matchesType && matchesCategory && matchesDate && matchesAmount;
        });

        // Sorting
        result.sort((a, b) => {
            if (sortConfig.key === 'date') {
                return sortConfig.direction === 'asc'
                    ? new Date(a.date).getTime() - new Date(b.date).getTime()
                    : new Date(b.date).getTime() - new Date(a.date).getTime();
            } else {
                return sortConfig.direction === 'asc'
                    ? a.amount - b.amount
                    : b.amount - a.amount;
            }
        });

        return result;
    }, [transactions, searchTerm, filterType, selectedCategory, dateRange, amountRange, sortConfig]);

    const handleSort = (key: 'date' | 'amount') => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc'
        }));
    };

    const handleDelete = (id: string) => {
        showConfirm({
            title: 'Hapus Transaksi?',
            message: 'Tindakan ini tidak dapat dibatalkan. Transaksi ini akan dihapus permanen.',
            confirmLabel: 'Ya, Hapus',
            type: 'danger',
            onConfirm: async () => {
                try {
                    await deleteTransaction(id);
                    addToast('Transaksi berhasil dihapus.', 'success');
                } catch (error) {
                    addToast('Gagal menghapus transaksi.', 'error');
                }
            }
        });
    };

    const handleExport = (type: 'PDF' | 'EXCEL') => {
        try {
            if (type === 'PDF') {
                exportToPDF(filteredTransactions, summary);
            } else {
                exportToExcel(filteredTransactions);
            }
            addToast(`Laporan ${type} berhasil diunduh.`, 'success');
        } catch (error) {
            addToast(`Gagal mengekspor laporan ${type}.`, 'error');
        }
    };

    const handleEdit = (tx: Transaction) => {
        setSelectedTransaction(tx);
        setIsEditModalOpen(true);
    };

    const handleDetail = (tx: Transaction) => {
        setSelectedTransaction(tx);
        setIsDetailModalOpen(true);
    };

    const summary = useMemo(() => {
        const income = filteredTransactions.filter(t => t.type === 'INCOME').reduce((sum, t) => sum + t.amount, 0);
        const expense = filteredTransactions.filter(t => t.type === 'EXPENSE').reduce((sum, t) => sum + t.amount, 0);
        return { income, expense, balance: income - expense };
    }, [filteredTransactions]);

    // Pagination
    const [pageSize] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const totalPages = Math.ceil(filteredTransactions.length / pageSize);
    const paginatedTransactions = filteredTransactions.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    return (
        <main className={styles.main}>
            {/* Edit Modal */}
            <Modal
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedTransaction(null);
                }}
                title="Ubah Transaksi"
            >
                {selectedTransaction && (
                    <TransactionForm
                        initialData={selectedTransaction}
                        onSuccess={() => {
                            setIsEditModalOpen(false);
                            setSelectedTransaction(null);
                        }}
                    />
                )}
            </Modal>

            {/* Detail Modal */}
            <Modal
                isOpen={isDetailModalOpen}
                onClose={() => {
                    setIsDetailModalOpen(false);
                    setSelectedTransaction(null);
                }}
                title="Detail Transaksi"
            >
                {selectedTransaction && (
                    <div className={styles.detailCard}>
                        <div className={styles.detailGrid}>
                            <div className={styles.detailItem}>
                                <label>Tanggal</label>
                                <p>{new Date(selectedTransaction.date).toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
                            </div>
                            <div className={styles.detailItem}>
                                <label>Tipe</label>
                                <p className={selectedTransaction.type === 'INCOME' ? styles.incomeText : styles.expenseText}>
                                    {selectedTransaction.type === 'INCOME' ? 'Pemasukan' : 'Pengeluaran'}
                                </p>
                            </div>
                            <div className={styles.detailItem}>
                                <label>Merchant / Toko</label>
                                <p>{selectedTransaction.merchantName || '-'}</p>
                            </div>
                            <div className={styles.detailItem}>
                                <label>Kategori</label>
                                <p>{categories.find(c => c.id === selectedTransaction.categoryId)?.name || 'Lain-lain'}</p>
                            </div>
                            <div className={styles.detailItem}>
                                <label>Nominal</label>
                                <p>{formatCurrency(selectedTransaction.amount)}</p>
                            </div>
                        </div>
                        <div className={styles.detailItem}>
                            <label>Keterangan</label>
                            <p>{selectedTransaction.note || '-'}</p>
                        </div>
                        <div className={styles.detailItem}>
                            <label>Bukti Transaksi</label>
                            <div className={styles.evidenceBox}>
                                {selectedTransaction.evidenceUrl ? (
                                    <img src={selectedTransaction.evidenceUrl} alt="Bukti" className={styles.evidenceImg} />
                                ) : (
                                    <div className={styles.noEvidence}>
                                        <Eye size={40} opacity={0.3} />
                                        <p>Tidak ada lampiran bukti.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Header */}
            <header className={styles.header}>
                <div className={styles.nav}>
                    <Link href="/" className={styles.backBtn}>
                        <ArrowLeft size={20} />
                        <span>Dashboard</span>
                    </Link>
                    <h1 className={styles.title}>Laporan Mutasi</h1>
                </div>

                <div className={styles.summaryBar}>
                    <div className={styles.summaryItem}>
                        <span>Total Pemasukan</span>
                        <p className={styles.incomeText}>{formatCurrency(summary.income)}</p>
                    </div>
                    <div className={styles.divider} />
                    <div className={styles.summaryItem}>
                        <span>Total Pengeluaran</span>
                        <p className={styles.expenseText}>{formatCurrency(summary.expense)}</p>
                    </div>
                    <div className={styles.divider} />
                    <div className={styles.summaryItem}>
                        <span>Selisih</span>
                        <p className={summary.balance >= 0 ? styles.incomeText : styles.expenseText}>
                            {formatCurrency(summary.balance)}
                        </p>
                    </div>
                </div>
            </header>

            {/* Controls */}
            <section className={styles.controls}>
                <div className={styles.searchCluster}>
                    <div className={styles.searchBox}>
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Cari transaksi..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select
                        className={styles.filterSelect}
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                        <option value="ALL">Semua Kategori</option>
                        {categories.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                    </select>
                    <button
                        className={`${styles.filterBtn} ${showFilters ? styles.activeTab : ''}`}
                        onClick={() => setShowFilters(!showFilters)}
                    >
                        <Filter size={18} />
                        Filter Lanjut
                    </button>
                </div>

                <div className={styles.tabBar}>
                    {['ALL', 'INCOME', 'EXPENSE'].map((type) => (
                        <button
                            key={type}
                            onClick={() => {
                                setFilterType(type as any);
                                setCurrentPage(1);
                            }}
                            className={`${styles.tab} ${filterType === type ? styles.activeTab : ''}`}
                        >
                            {type === 'ALL' ? 'Semua' : type === 'INCOME' ? 'Pemasukan' : 'Pengeluaran'}
                        </button>
                    ))}
                </div>

                <div className={styles.actionCluster}>
                    <button
                        className={styles.exportBtn}
                        onClick={() => handleExport('PDF')}
                    >
                        <Download size={18} />
                        PDF
                    </button>
                    <button
                        className={styles.exportBtn}
                        onClick={() => handleExport('EXCEL')}
                    >
                        <Download size={18} />
                        Excel
                    </button>
                </div>
            </section>

            {/* Advanced Filters */}
            {showFilters && (
                <section className={styles.filterDrawer}>
                    <div className={styles.filterGroup}>
                        <label className={styles.filterLabel}>Rentang Tanggal</label>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <input
                                type="date"
                                className={styles.filterInput}
                                value={dateRange.start}
                                onChange={e => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                            />
                            <span>s/d</span>
                            <input
                                type="date"
                                className={styles.filterInput}
                                value={dateRange.end}
                                onChange={e => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                            />
                        </div>
                    </div>
                    <div className={styles.filterGroup}>
                        <label className={styles.filterLabel}>Rentang Nominal (IDR)</label>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <input
                                type="number"
                                placeholder="Min"
                                className={styles.filterInput}
                                value={amountRange.min}
                                onChange={e => setAmountRange(prev => ({ ...prev, min: e.target.value }))}
                            />
                            <span>-</span>
                            <input
                                type="number"
                                placeholder="Max"
                                className={styles.filterInput}
                                value={amountRange.max}
                                onChange={e => setAmountRange(prev => ({ ...prev, max: e.target.value }))}
                            />
                        </div>
                    </div>
                </section>
            )}

            {/* Table/List View */}
            <section className={styles.listView}>
                <GlassCard className={styles.tableCard}>
                    <div className={styles.tableHeader}>
                        <span
                            className={`${styles.colDate} ${styles.sortableHeader}`}
                            onClick={() => handleSort('date')}
                        >
                            Tanggal
                            <ArrowUpDown size={14} opacity={sortConfig.key === 'date' ? 1 : 0.3} />
                        </span>
                        <span className={styles.colNote}>Keterangan</span>
                        <span className={styles.colCategory}>Kategori</span>
                        <span
                            className={`${styles.colAmount} ${styles.sortableHeader}`}
                            onClick={() => handleSort('amount')}
                        >
                            Nominal
                            <ArrowUpDown size={14} opacity={sortConfig.key === 'amount' ? 1 : 0.3} />
                        </span>
                        <span className={styles.colAction}>Aksi</span>
                    </div>

                    <div className={styles.tableBody}>
                        {isLoading ? (
                            <div className={styles.emptyState}>
                                <div className={styles.spinner}></div>
                                <p>Menyinkronkan data...</p>
                            </div>
                        ) : paginatedTransactions.length === 0 ? (
                            <div className={styles.emptyState}>
                                <p>Tidak ada transaksi yang ditemukan.</p>
                            </div>
                        ) : (
                            paginatedTransactions.map((tx) => (
                                <div key={tx.id} className={styles.row}>
                                    <div className={styles.colDate}>{new Date(tx.date).toLocaleDateString('id-ID')}</div>
                                    <div className={styles.colNote}>
                                        <p>{tx.merchantName || 'Tanpa Nama Toko'}</p>
                                        <span className={styles.subNote}>{tx.note}</span>
                                    </div>
                                    <div className={styles.colCategory}>
                                        <span className={styles.catBadge}>
                                            {categories.find(c => c.id === tx.categoryId)?.name || 'Lain-lain'}
                                        </span>
                                    </div>
                                    <div className={`${styles.colAmount} ${tx.type === 'INCOME' ? styles.incomeText : styles.expenseText}`}>
                                        {tx.type === 'INCOME' ? '+' : '-'}{formatCurrency(tx.amount)}
                                    </div>
                                    <div className={styles.colAction}>
                                        <button
                                            className={styles.rowActionBtn}
                                            title="Detail"
                                            onClick={() => handleDetail(tx)}
                                        >
                                            <Eye size={16} />
                                        </button>
                                        <button
                                            className={styles.rowActionBtn}
                                            title="Ubah"
                                            onClick={() => handleEdit(tx)}
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            className={styles.rowActionBtn}
                                            title="Hapus"
                                            onClick={() => handleDelete(tx.id)}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </GlassCard>
            </section>

            {/* Pagination Footer */}
            <footer className={styles.footer}>
                <p>Menampilkan {paginatedTransactions.length} dari {filteredTransactions.length} transaksi</p>
                <div className={styles.pagination}>
                    <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(p => p - 1)}
                    >
                        Sebelumnya
                    </button>
                    <div className={styles.pageInfo}>
                        Halaman {currentPage} dari {totalPages || 1}
                    </div>
                    <button
                        disabled={currentPage === totalPages || totalPages === 0}
                        onClick={() => setCurrentPage(p => p + 1)}
                    >
                        Selanjutnya
                    </button>
                </div>
            </footer>
        </main>
    );
}
