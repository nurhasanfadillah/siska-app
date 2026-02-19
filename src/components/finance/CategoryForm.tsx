"use client";

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFinanceStore } from '@/store/financeStore';
import { Save, Sparkles } from 'lucide-react';
import styles from './CategoryForm.module.css';
import { Category } from '@/services/types';

const categorySchema = z.object({
    name: z.string().min(1, 'Nama kategori harus diisi'),
    type: z.enum(['INCOME', 'EXPENSE']),
    icon: z.string().min(1, 'Ikon harus dipilih'),
    color: z.string().min(1, 'Warna harus dipilih'),
    description: z.string().optional(),
    isActive: z.boolean(),
});

type CategoryValues = z.infer<typeof categorySchema>;

interface CategoryFormProps {
    onSuccess: () => void;
    initialData?: Category;
}

const ICONS = ['DollarSign', 'Utensils', 'Truck', 'ShoppingBag', 'Home', 'Smartphone', 'Zap', 'Briefcase', 'Heart', 'Code'];
const COLORS = ['#007AFF', '#00D1FF', '#FF4D4D', '#FFD700', '#AF52DE', '#FF9500', '#4CD964', '#8E8E93'];

import { useUIStore } from '@/store/uiStore';

export const CategoryForm: React.FC<CategoryFormProps> = ({ onSuccess, initialData }) => {
    const { addCategory, updateCategory } = useFinanceStore();
    const { addToast, showConfirm } = useUIStore();

    // ... watch icons ...
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        setValue,
        watch
    } = useForm<CategoryValues>({
        resolver: zodResolver(categorySchema),
        defaultValues: initialData || {
            type: 'EXPENSE',
            isActive: true,
            icon: 'Tag',
            color: '#007AFF'
        }
    });

    const currentIcon = watch('icon');
    const currentColor = watch('color');

    const onSubmit = (data: CategoryValues) => {
        showConfirm({
            title: initialData ? 'Ubah Kategori?' : 'Tambah Kategori?',
            message: initialData
                ? 'Perubahan pada kategori akan mempengaruhi catatan transaksi terkait.'
                : 'Kategori baru akan ditambahkan ke daftar pilihan transaksi.',
            confirmLabel: 'Simpan',
            type: 'success',
            onConfirm: async () => {
                try {
                    if (initialData) {
                        await updateCategory(initialData.id, data);
                        addToast(`Kategori "${data.name}" berhasil diperbarui.`, 'success');
                    } else {
                        await addCategory(data);
                        addToast(`Kategori "${data.name}" berhasil ditambahkan.`, 'success');
                    }
                    onSuccess();
                } catch (error) {
                    addToast('Gagal menyimpan kategori.', 'error');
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
                <label className={styles.label}>Nama Kategori</label>
                <input
                    {...register('name')}
                    placeholder="Nama kategori..."
                    className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
                />
                {errors.name && <span className={styles.error}>{errors.name.message}</span>}
            </div>

            <div className={styles.group}>
                <label className={styles.label}>Warna Identitas</label>
                <div className={styles.colorGrid}>
                    {COLORS.map(color => (
                        <button
                            key={color}
                            type="button"
                            className={`${styles.colorCircle} ${currentColor === color ? styles.activeColor : ''}`}
                            style={{ backgroundColor: color }}
                            onClick={() => setValue('color', color)}
                        />
                    ))}
                </div>
            </div>

            <div className={styles.group}>
                <label className={styles.label}>Pilih Ikon</label>
                <div className={styles.iconGrid}>
                    {ICONS.map(icon => (
                        <button
                            key={icon}
                            type="button"
                            className={`${styles.iconItem} ${currentIcon === icon ? styles.activeIcon : ''}`}
                            onClick={() => setValue('icon', icon)}
                        >
                            {icon}
                        </button>
                    ))}
                </div>
            </div>

            <div className={styles.group}>
                <label className={styles.label}>Deskripsi (Opsional)</label>
                <textarea
                    {...register('description')}
                    placeholder="Keterangan kategori..."
                    className={styles.textarea}
                />
            </div>

            <div className={styles.checkGroup}>
                <input {...register('isActive')} type="checkbox" id="isActive" />
                <label htmlFor="isActive">Kategori Aktif</label>
            </div>

            <button type="submit" disabled={isSubmitting} className={styles.submitBtn}>
                <Save size={18} />
                {isSubmitting ? 'Menyimpan...' : 'Simpan Kategori'}
            </button>
        </form>
    );
};
