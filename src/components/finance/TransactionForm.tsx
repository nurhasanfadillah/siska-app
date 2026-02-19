"use client";

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import styles from './TransactionForm.module.css';
import { useFinanceStore } from '@/store/financeStore';
import { useUIStore } from '@/store/uiStore';
import { OCRService, OCRResult } from '@/services/OCRService';
import { Save, Paperclip, Sparkles, Wand2 } from 'lucide-react';

import { Transaction } from '@/services/types';

const transactionSchema = z.object({
    type: z.enum(['INCOME', 'EXPENSE']),
    amount: z.number().min(1, 'Jumlah harus lebih dari 0'),
    categoryId: z.string().min(1, 'Kategori harus dipilih'),
    date: z.string().min(1, 'Tanggal harus diisi'),
    merchantName: z.string().optional(),
    note: z.string().optional(),
});

type TransactionValues = z.infer<typeof transactionSchema>;

interface TransactionFormProps {
    onSuccess: () => void;
    initialData?: Transaction;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onSuccess, initialData }) => {
    const { addTransaction, updateTransaction, categories } = useFinanceStore();
    const { addToast, showConfirm } = useUIStore();
    const [evidence, setEvidence] = React.useState<string | undefined>(initialData?.evidenceUrl);
    const [isOCRScanning, setIsOCRScanning] = React.useState(false);
    const [ocrResult, setOcrResult] = React.useState<OCRResult | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
        watch,
        setValue
    } = useForm<TransactionValues>({
        resolver: zodResolver(transactionSchema),
        defaultValues: initialData ? {
            type: initialData.type,
            amount: initialData.amount,
            categoryId: initialData.categoryId,
            date: initialData.date,
            note: initialData.note,
            merchantName: initialData.merchantName,
        } : {
            type: 'EXPENSE',
            date: new Date().toISOString().split('T')[0],
        }
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setEvidence(reader.result as string);
                setOcrResult(null); // Reset OCR for new file
            };
            reader.readAsDataURL(file);
        }
    };

    const handleOCR = async () => {
        if (!evidence) return;
        setIsOCRScanning(true);
        try {
            const result = await OCRService.scanReceipt(evidence);
            setOcrResult(result);
            addToast('Bukti transaksi berhasil dipindai!', 'info');
        } catch (error) {
            console.error('OCR Failed:', error);
            addToast('Gagal mendeteksi teks dari bukti transaksi.', 'error');
        } finally {
            setIsOCRScanning(false);
        }
    };

    const applyOCRValue = (key: keyof OCRResult) => {
        if (!ocrResult || !ocrResult[key]) return;
        if (key === 'amount') setValue('amount', ocrResult.amount as number);
        if (key === 'date') setValue('date', ocrResult.date as string);
        if (key === 'merchantName') setValue('merchantName', ocrResult.merchantName as string);
        addToast(`Menerapkan ${key} dari OCR`, 'info', 1500);
    };

    const onSubmit = (data: TransactionValues) => {
        showConfirm({
            title: initialData ? 'Simpan Perubahan?' : 'Simpan Transaksi?',
            message: initialData
                ? 'Anda akan mengubah data transaksi ini. Lanjutkan?'
                : 'Data transaksi akan disimpan ke catatan keuangan Anda.',
            confirmLabel: 'Ya, Simpan',
            type: 'success',
            onConfirm: async () => {
                try {
                    if (initialData) {
                        await updateTransaction(initialData.id, { ...data, evidenceUrl: evidence });
                        addToast('Transaksi berhasil diperbarui!', 'success');
                    } else {
                        await addTransaction({
                            ...data,
                            evidenceUrl: evidence,
                            userId: 'current-user', // Mock user
                        });
                        addToast('Transaksi berhasil ditambahkan!', 'success');
                    }
                    reset();
                    onSuccess();
                } catch (error) {
                    addToast('Gagal menyimpan transaksi.', 'error');
                }
            }
        });
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
            <div className={styles.typeSwitcher}>
                <label className={styles.radioLabel}>
                    <input {...register('type')} type="radio" value="INCOME" className={styles.radioInput} />
                    <span className={styles.radioText}>Pemasukan</span>
                </label>
                <label className={styles.radioLabel}>
                    <input {...register('type')} type="radio" value="EXPENSE" className={styles.radioInput} />
                    <span className={styles.radioText}>Pengeluaran</span>
                </label>
            </div>

            <div className={styles.group}>
                <label className={styles.label}>Jumlah (Rp)</label>
                <input
                    {...register('amount', { valueAsNumber: true })}
                    type="number"
                    placeholder="0"
                    className={`${styles.input} ${errors.amount ? styles.inputError : ''}`}
                />
                {errors.amount && <span className={styles.error}>{errors.amount.message}</span>}
            </div>

            <div className={styles.group}>
                <label className={styles.label}>Merchant / Nama Toko</label>
                <input
                    {...register('merchantName')}
                    placeholder="Contoh: Tokopedia, Starbucks..."
                    className={styles.input}
                />
            </div>

            <div className={styles.grid}>
                <div className={styles.group}>
                    <label className={styles.label}>Kategori</label>
                    <select
                        {...register('categoryId')}
                        className={`${styles.select} ${errors.categoryId ? styles.inputError : ''}`}
                    >
                        <option value="">Pilih Kategori</option>
                        {categories
                            .filter(cat => cat.type === watch('type') && cat.isActive)
                            .map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))
                        }
                    </select>
                </div>
                <div className={styles.group}>
                    <label className={styles.label}>Tanggal</label>
                    <input {...register('date')} type="date" className={styles.input} />
                </div>
            </div>

            <div className={styles.group}>
                <label className={styles.label}>Catatan</label>
                <textarea
                    {...register('note')}
                    placeholder="Keterangan transaksi..."
                    className={styles.textarea}
                />
            </div>

            <div className={styles.group}>
                <label className={styles.label}>Bukti Transaksi</label>
                <div className={styles.fileUpload}>
                    <Paperclip size={18} />
                    <span>{evidence ? 'Bukti Terunggah' : 'Unggah Gambar/PDF'}</span>
                    <input type="file" className={styles.fileInput} onChange={handleFileChange} accept="image/*" />
                </div>
                {evidence && !initialData && (
                    <button
                        type="button"
                        onClick={handleOCR}
                        disabled={isOCRScanning}
                        className={styles.ocrBtn}
                    >
                        {isOCRScanning ? (
                            <span className={styles.scanning}>Sedang Memindai...</span>
                        ) : (
                            <>
                                <Sparkles size={16} />
                                <span>Pindai Bukti (OCR)</span>
                            </>
                        )}
                    </button>
                )}

                {ocrResult && (
                    <div className={styles.suggestions}>
                        <p className={styles.suggestionTitle}>
                            <Wand2 size={14} /> Hasil Pemindaian (Draft):
                        </p>
                        <div className={styles.suggestionGrid}>
                            {ocrResult.merchantName && (
                                <button type="button" onClick={() => applyOCRValue('merchantName')}>
                                    Toko: {ocrResult.merchantName}
                                </button>
                            )}
                            {ocrResult.amount && (
                                <button type="button" onClick={() => applyOCRValue('amount')}>
                                    Total: Rp {ocrResult.amount.toLocaleString()}
                                </button>
                            )}
                            {ocrResult.date && (
                                <button type="button" onClick={() => applyOCRValue('date')}>
                                    Tgl: {ocrResult.date}
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
            <div className={styles.formFooter}>
                <button type="submit" disabled={isSubmitting} className={styles.submitBtn}>
                    <Save size={18} />
                    {isSubmitting ? 'Menyimpan...' : 'Simpan Transaksi'}
                </button>
            </div>
        </form>
    );
};
