# SISKA (Smart Intelligent System Keuangan Asisten)

![SISKA Banner](https://images.unsplash.com/photo-1551288049-bbbda536ad37?q=80&w=2070&auto=format&fit=crop)

SISKA adalah platform manajemen keuangan premium yang didesain untuk asisten keuangan cerdas. Membawa pengalaman futuristik dengan desain glassmorphism, performa tingkat tinggi, dan fitur pintar seperti OCR untuk ekstraksi data kuitansi secara otomatis.

## ✨ Fitur Unggulan

- **🚀 Futuristik UI/UX**: Desain modern dengan mode gelap (soft dark gray) dan aksen biru gradasi.
- **📱 Progressive Web App (PWA)**: Dapat diinstal di desktop/mobile, mendukung mode offline terbatas, dan notifikasi konektivitas.
- **🔍 Smart OCR Scanning**: Scan kuitansi/fotokopi transaksi menggunakan Tesseract.js untuk deteksi nominal, toko, dan tanggal secara otomatis.
- **📊 Real-time Analytics**: Visualisasi arus kas dan statistik ringkasan keuangan yang instan.
- **🛡️ Data Security & Confirmation**: Sistem konfirmasi global pada setiap tindakan penghapusan atau perubahan data penting.
- **📄 Export Reports**: Unduh laporan keuangan dalam format **PDF** dan **Excel** dengan satu klik.

## 🛠️ Tech Stack

- **Framework**: Next.js 15+ (App Router)
- **State Management**: Zustand
- **Form Handling**: React Hook Form + Zod Validation
- **Styling**: Vanilla CSS Modules (Glassmorphism & Flexbox/Grid)
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **PWA**: @ducanh2912/next-pwa
- **OCR Engine**: Tesseract.js
- **Reporting**: jsPDF & SheetJS (XLSX)

## 📦 Persiapan & Instalasi

1. **Clone repositori**:
   ```bash
   git clone <repository-url>
   cd siska_project2
   ```

2. **Instal dependensi**:
   ```bash
   npm install
   ```

3. **Konfigurasi Environment**:
   Salin file `.env.example` menjadi `.env.local` dan sesuaikan nilainya.

4. **Jalankan mode development**:
   ```bash
   npm run dev
   ```

## 🚀 Deployment

### Vercel (Rekomendasi)
Aplikasi ini sudah dioptimalkan untuk Vercel. Anda cukup menghubungkan repositori GitHub Anda dan Vercel akan secara otomatis mendeteksi konfigurasi Next.js.

### Manual Build
```bash
npm run build
npm run start
```

## 📈 Roadmap Pengembangan
- [x] Implementasi Base UI & Dashboard
- [x] Sinkronisasi Local Storage Provider
- [x] Sistem Konfirmasi & Notifikasi Global
- [x] Optimalisasi PWA & Mobile View
- [ ] Integrasi Database Cloud (Supabase/PostgreSQL)
- [ ] Multi-user & Auth System
- [ ] AI Insights untuk prediksi keuangan

---
**SISKA** - Dibuat dengan presisi untuk masa depan manajemen keuangan Anda.
