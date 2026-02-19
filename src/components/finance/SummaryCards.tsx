"use client";

import React, { useMemo } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { ArrowUpRight, ArrowDownRight, Wallet, CreditCard } from 'lucide-react';
import styles from './SummaryCards.module.css';
import { useFinanceStore } from '@/store/financeStore';
import { formatCurrency } from '@/utils/formatters';

export const SummaryCards = () => {
    const { transactions } = useFinanceStore();

    const summary = useMemo(() => {
        const income = transactions
            .filter(t => t.type === 'INCOME')
            .reduce((sum, t) => sum + t.amount, 0);
        const expense = transactions
            .filter(t => t.type === 'EXPENSE')
            .reduce((sum, t) => sum + t.amount, 0);

        return {
            balance: income - expense,
            income,
            expense,
            count: transactions.length
        };
    }, [transactions]);

    const stats = [
        { title: "Total Saldo", value: formatCurrency(summary.balance), icon: <Wallet size={20} />, trend: "Total Kumulatif", isPositive: summary.balance >= 0 },
        { title: "Pemasukan", value: formatCurrency(summary.income), icon: <ArrowUpRight size={20} />, trend: "Total Periode", isPositive: true },
        { title: "Pengeluaran", value: formatCurrency(summary.expense), icon: <ArrowDownRight size={20} />, trend: "Total Periode", isPositive: false },
        { title: "Total Transaksi", value: summary.count.toString(), icon: <CreditCard size={20} />, trend: "Aktivitas", isPositive: true },
    ];

    return (
        <div className={styles.grid}>
            {stats.map((stat, index) => (
                <GlassCard key={index} hoverEffect className={styles.statCard}>
                    <div className={styles.iconWrapper}>
                        {stat.icon}
                    </div>
                    <div className={styles.content}>
                        <span className={styles.label}>{stat.title}</span>
                        <h3 className={styles.value}>{stat.value}</h3>
                        <div className={`${styles.trend} ${stat.isPositive ? styles.positive : styles.negative}`}>
                            {stat.trend}
                        </div>
                    </div>
                </GlassCard>
            ))}
        </div>
    );
};
