"use client";

import React from 'react';
import Link from 'next/link';
import { WifiOff, RefreshCw, Home } from 'lucide-react';
import styles from './offline.module.css';

export default function OfflinePage() {
    return (
        <main className={styles.main}>
            <div className={styles.container}>
                <div className={styles.iconBox}>
                    <WifiOff size={64} />
                </div>
                <h1>Penyambungan Terputus</h1>
                <p>
                    Sepertinya Anda sedang offline. SISKA dapat menyimpan data dalam cache lokal,
                    namun fitur tertentu memerlukan koneksi internet untuk sinkronisasi.
                </p>
                <div className={styles.actions}>
                    <button
                        className={styles.retryBtn}
                        onClick={() => window.location.reload()}
                    >
                        <RefreshCw size={18} />
                        Coba Lagi
                    </button>
                    <Link href="/" className={styles.homeLink}>
                        <Home size={18} />
                        Halaman Utama
                    </Link>
                </div>
            </div>
        </main>
    );
}
