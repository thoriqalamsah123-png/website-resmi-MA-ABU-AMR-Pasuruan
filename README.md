# MA AZ ZAHRAH Kota Pasuruan - Website Resmi & Portal SPMB

Portal resmi dan sistem informasi terpadu **Madrasah Aliyah MA AZ ZAHRAH Kota Pasuruan**. Dibangun dengan arsitektur modern menggunakan React 19, TypeScript, Tailwind CSS, Vite, dan terintegrasi dengan Firebase Cloud Firestore untuk sinkronisasi real-time.

---

## 🚀 Fitur Unggulan

- **Profil Madrasah Lengkap**: Visi, misi, sejarah, struktur organisasi, dan sambutan kepala madrasah.
- **Akademik & Jurusan**: Program Unggulan (Tahfidzul Qur'an & Riset MYRES), Peminatan MIPA, IPS, Keagamaan, serta Kurikulum Merdeka Plus.
- **Kesiswaan & Prestasi**: Dokumentasi kejuaraan, direktori guru/tenaga pendidik, ekstrakurikuler, dan jejaring alumni.
- **Penerimaan Murid Baru (SPMB Online)**: Formulir pendaftaran calon santri baru dengan unduh bukti registrasi dan verifikasi panitia.
- **Warta & Informasi Publik**: Berita terkini, pengumuman resmi dengan lampiran, kalender agenda madrasah, unduhan dokumen, dan galeri foto/video.
- **Panel Administrasi Real-time**: Kelola seluruh konten, identitas madrasah, cadangan database JSON, serta status kuota cloud.
- **Integrasi Multi-Kanal**: Terhubung dengan WhatsApp konsultasi cerdas (*Online/Away status*), media sosial, **GitHub**, dan **Blogspot.com**.

---

## 📦 Cara Menjalankan Secara Lokal

Pastikan Anda telah menginstal [Node.js](https://nodejs.org/) (versi 18 ke atas):

```bash
# 1. Pasang dependensi
npm install

# 2. Jalankan server pengembangan lokal (port 3000)
npm run dev

# 3. Bangun paket untuk produksi
npm run build

# 4. Pratinjau hasil build produksi
npm run preview
```

Buka peramban Anda di: `http://localhost:3000`

---

## 🐙 Panduan Menghubungkan ke GitHub

Repositori git lokal pada proyek ini telah diinisialisasi pada branch utama `main`.

### Langkah-langkah Push ke GitHub:

1. Buat repositori baru di akun GitHub Anda melalui:  
   👉 **[https://github.com/new](https://github.com/new)**  
   *(Beri nama repositori, misalnya: `ma-azzahrah-website`, pilih Public atau Private, dan jangan centang "Initialize with README" karena sudah ada).*

2. Hubungkan repositori lokal Anda ke GitHub dan lakukan push:
   ```bash
   # Tambahkan remote repository
   git remote add origin https://github.com/USERNAME_GITHUB_ANDA/NAMA_REPO.git

   # Pastikan branch berada di main
   git branch -M main

   # Unggah seluruh kode ke GitHub
   git push -u origin main
   ```

3. **Deployment Otomatis Gratis**:
   Setelah berada di GitHub, Anda dapat menghubungkan repositori ini dengan:
   - **Vercel**: Masuk ke [vercel.com](https://vercel.com) > *Add New Project* > Pilih repositori GitHub Anda > Klik *Deploy*.
   - **Netlify**: Masuk ke [netlify.com](https://netlify.com) > *Import from Git* > Klik *Deploy*.
   - **GitHub Pages**: Konfigurasikan file workflow GitHub Actions untuk build Vite.

---

## 📝 Panduan Menghubungkan ke Blogspot.com (Blogger)

Website ini mendukung koneksi dua arah dengan blog **Blogspot**:

### 1. Menampilkan Tautan Blogspot di Website Ini
1. Masuk ke **Panel Admin Madrasah** (`#/admin`).
2. Buka tab **Pengaturan Identitas & Konfigurasi Web**.
3. Pada bagian **Media Sosial & Tautan Eksternal**, masukkan URL Blogspot Anda di kolom **Tautan Blogspot / Blogger** (contoh: `https://ma-azzahrah.blogspot.com`).
4. Klik **Simpan Seluruh Pengaturan**.
5. Banner khusus Blogspot akan otomatis aktif di **Halaman Berita**, menu navigasi **Navbar**, dan **Footer**.

### 2. Memasang Tombol Kembali di Blogspot (Blogger)
Agar pengunjung blogspot dapat dengan mudah kembali ke Website Resmi MA Az Zahrah:
1. Buka dashboard [Blogger](https://www.blogger.com).
2. Pilih menu **Tata Letak (Layout)**.
3. Klik **Tambahkan Gadget (Add a Gadget)** pada bagian Sidebar atau Header.
4. Pilih **HTML/JavaScript**, lalu tempel kode berikut:

```html
<div style="text-align: center; margin: 15px 0;">
  <a href="https://URL-WEBSITE-RESMI-ANDA" target="_blank" 
     style="display: inline-block; padding: 12px 20px; background: #0E6B38; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold; font-family: sans-serif; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
    🏛️ Kunjungi Website Resmi MA AZ ZAHRAH
  </a>
</div>
```

---

## 🛠️ Tumpukan Teknologi

- **Frontend Core**: React 19, TypeScript
- **Styling**: Tailwind CSS v4
- **Animasi & Interaktivitas**: Motion (`motion/react`), Lucide React Icons
- **Database & Cloud**: Firebase Firestore (dengan mode Quota Guard & Offline LocalStorage Fallback)
- **Bundler & Tooling**: Vite 6, TSX

---

## 📄 Hak Cipta & Lisensi

© 2026 MA AZ ZAHRAH Kota Pasuruan. Hak Cipta Dilindungi Undang-Undang.
