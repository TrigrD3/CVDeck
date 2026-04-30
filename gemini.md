# Product Requirements Document (PRD) - CVDeck

## 1. Pengantar

### 1.1. Tujuan Dokumen
Dokumen ini merinci persyaratan produk untuk "CVDeck," sebuah aplikasi web yang bertujuan untuk menyederhanakan proses konversi Curriculum Vitae (CV) ke dalam format Markdown terstruktur dan kemudian menjadi presentasi yang profesional (PPT/PPTX). Dokumen ini akan memandu tim pengembangan dalam membangun, menguji, dan meluncurkan produk.

### 1.2. Ruang Lingkup
CVDeck akan menyediakan antarmuka pengguna yang intuitif untuk mengunggah CV, mengelola proses konversi, dan mengunduh output dalam format Markdown atau PPTX. Dokumen ini mencakup fungsionalitas inti, pengalaman pengguna, serta persyaratan teknis awal.

### 1.3. Target Audiens
*   **Pencari Kerja:** Individu yang ingin membuat presentasi diri yang menarik dan profesional dari CV mereka dengan cepat.
*   **Recruiter/HR Professional:** Individu atau tim yang ingin menganalisis dan mempresentasikan profil kandidat secara efisien.
*   **Career Coach:** Profesional yang membantu klien mereka menyusun profil dan presentasi karir yang efektif.

## 2. Visi Produk

### 2.1. Masalah yang Diselesaikan
*   Kesulitan membuat presentasi CV yang menarik dan profesional secara manual dari nol.
*   Waktu yang terbuang untuk menyalin-tempel informasi CV ke format presentasi.
*   Kurangnya standarisasi dalam presentasi CV.
*   Inkonsistensi format CV yang menyulitkan analisis cepat.

### 2.2. Solusi yang Ditawarkan
CVDeck akan mengotomatisasi proses ekstraksi data dari CV, menstrukturkannya ke dalam format Markdown yang fleksibel, dan menghasilkan presentasi PPTX yang dapat disesuaikan. Ini akan memungkinkan pengguna untuk fokus pada konten daripada format.

### 2.3. Goal Produk
*   Menjadi alat utama bagi pencari kerja dan profesional HR untuk konversi CV ke presentasi.
*   Menyediakan pengalaman konversi yang cepat, akurat, dan mudah digunakan.
*   Meningkatkan efisiensi dalam persiapan presentasi profil.

## 3. Fitur

### 3.1. Fitur Utama (Core Features)

#### F1: Unggah CV
*   Pengguna dapat mengunggah file CV dalam format PDF atau DOCX.
*   Mendukung unggahan file tunggal.
*   Ukuran file maksimum: 10 MB.

#### F2: Parsing CV
*   Aplikasi akan menggunakan parser CV untuk mengekstrak informasi kunci:
    *   Informasi Personal (Nama, Kontak, Email, Portofolio/LinkedIn)
    *   Ringkasan/Objektif Karir
    *   Pengalaman Kerja (Perusahaan, Posisi, Durasi, Deskripsi Singkat, Poin-poin Prestasi)
    *   Pendidikan (Institusi, Jurusan, Gelar, Tahun Lulus)
    *   Keterampilan (Teknis, Soft Skills, Bahasa)
    *   Proyek/Portofolio (Nama Proyek, Deskripsi, Link)
    *   Penghargaan/Sertifikasi
*   Menangani berbagai layout CV dengan akurasi sebaik mungkin (kemungkinan menggunakan API pihak ketiga).

#### F3: Konversi ke Markdown
*   Data terstruktur hasil parsing akan diubah menjadi format Markdown yang rapi dan terorganisir.
*   Setiap bagian CV (Personal, Pengalaman, Pendidikan, Keterampilan, dll.) akan memiliki header Markdown yang sesuai (`#`, `##`, `###`).
*   Deskripsi dan daftar akan menggunakan format bullet point atau numbered list Markdown.

#### F4: Generasi Presentasi (PPTX)
*   Menggunakan data Markdown (dan/atau data terstruktur asli) untuk menghasilkan file PPTX.
*   Setiap bagian utama CV (Ringkasan, Pengalaman, Pendidikan, Keterampilan) akan menjadi slide terpisah secara default.
*   Template presentasi default yang profesional akan disediakan.
*   Pengguna dapat mengunduh file PPTX yang dihasilkan.

#### F5: Unduh Hasil
*   Pengguna dapat mengunduh file Markdown (.md) yang dihasilkan.
*   Pengguna dapat mengunduh file Presentasi (.pptx) yang dihasilkan.

### 3.2. Fitur Sekunder/Bonus (untuk fase selanjutnya)

#### F6: Pratinjau Markdown & Edit Ringan
*   Pengguna dapat melihat pratinjau output Markdown sebelum konversi ke PPT.
*   Pengguna dapat melakukan editing ringan pada teks Markdown langsung di browser.

#### F7: Pilihan Template PPT
*   Pengguna dapat memilih dari beberapa template desain PPT yang berbeda.
*   Opsi kustomisasi dasar (warna aksen, font, layout slide).

#### F8: Fitur Login & Riwayat
*   Pengguna dapat membuat akun untuk menyimpan CV yang diunggah dan presentasi yang dihasilkan.
*   Melihat riwayat konversi sebelumnya.

## 4. Pengalaman Pengguna (User Experience - UX)

### 4.1. User Persona (Singkat)
*   **Nama:** Sarah, Pencari Kerja Junior
    *   **Kebutuhan:** Membutuhkan presentasi CV yang cepat dan menarik untuk wawancara. Tidak mahir desain, ingin proses yang mudah.
    *   **Tujuan:** Mendapatkan pekerjaan pertama yang ideal dengan presentasi yang berkesan.
*   **Nama:** Budi, HR Manager
    *   **Kebutuhan:** Menganalisis banyak CV dan menyajikan kandidat terpilih kepada manajemen dalam format yang ringkas dan profesional.
    *   **Tujuan:** Efisiensi dalam proses rekrutmen.

### 4.2. Alur Pengguna (User Flow)

1.  **Akses Aplikasi:** Pengguna mengunjungi URL CVDeck.
2.  **Unggah CV:** Pengguna melihat form unggah file CV (PDF/DOCX).
3.  **Proses Konversi:** Pengguna mengunggah CV dan melihat indikator loading.
4.  **Hasil Konversi:** Setelah proses selesai (atau ada error), pengguna disajikan opsi untuk:
    *   Mengunduh file Markdown.
    *   Mengunduh file PPTX (menggunakan template default).
5.  **(Fase Selanjutnya) Pratinjau & Kustomisasi:** Pengguna dapat melihat pratinjau Markdown, mengeditnya, memilih template PPT, dan mengunduh PPTX yang sudah disesuaikan.

### 4.3. Wireframe/Mockup (Konseptual)
*   **Halaman Utama:** Area drop-zone/tombol "Unggah CV Anda (PDF/DOCX)". Mungkin ada sedikit deskripsi produk.
*   **Halaman Proses:** Loading spinner/progress bar, pesan "Memproses CV Anda...".
*   **Halaman Hasil:** Dua tombol unduh besar: "Unduh Markdown" dan "Unduh Presentasi (PPTX)".
*   **(Fase Selanjutnya) Halaman Pratinjau/Edit:** Panel kiri untuk Markdown, panel kanan untuk pratinjau PPT, sidebar untuk opsi kustomisasi PPT.

## 5. Persyaratan Teknis

### 5.1. Arsitektur
*   **Awal:** Monolitik dengan modul-modul yang terintegrasi (Backend API, CV Parser, Markdown Converter, PPT Generator).
*   **Penting:** Penggunaan antrean tugas (Task Queue) untuk proses parsing dan generasi PPT yang memakan waktu, untuk menjaga responsivitas aplikasi.

### 5.2. Teknologi
*   **Frontend:** React, Vue.js, atau Next.js (untuk SPA interaktif).
*   **Backend:**
    *   **Bahasa:** Python (karena kaya akan library NLP dan PPT generation) atau Node.js (untuk API yang cepat). Jika Python, framework seperti Flask/Django. Jika Node.js, framework seperti Express.
    *   **Library Parsing CV:** Pertimbangkan penggunaan API pihak ketiga (misalnya, Sovren, Affinda, Rchilli) untuk akurasi optimal, atau library Python open-source seperti `spaCy`, `pdfminer.six`, `python-docx` jika membangun sendiri.
    *   **Library PPT Generation:** `python-pptx` (untuk Python) atau `pptxgenjs` (untuk Node.js).
*   **Database:** PostgreSQL atau MySQL (untuk menyimpan metadata, riwayat, template, jika ada fitur login).
*   **File Storage:** Penyimpanan lokal (untuk awal), atau layanan cloud seperti AWS S3 / Google Cloud Storage untuk skalabilitas dan keandalan.
*   **Task Queue:** Redis Queue (RQ) dengan Celery (jika Python) atau BullMQ (jika Node.js) untuk manajemen tugas asinkron.

### 5.3. Integrasi
*   **Optional:** Integrasi dengan layanan parsing CV pihak ketiga melalui REST API.

### 5.4. Skalabilitas & Performa
*   Aplikasi harus dirancang untuk dapat ditingkatkan (scale out) jika diperlukan, terutama bagian pemrosesan tugas (worker untuk task queue).
*   Waktu respons API untuk unggahan CV harus cepat (tugas berat dilakukan secara asinkron).

### 5.5. Keamanan
*   Validasi input yang ketat untuk mencegah serangan.
*   Penanganan file yang aman (penyimpanan sementara, penghapusan file setelah waktu tertentu).
*   Autentikasi dan otorisasi yang kuat (jika ada fitur login).
*   Penggunaan HTTPS.

## 6. Metrik Keberhasilan

*   **Jumlah Unggahan CV Harian/Mingguan:** Mengukur adopsi fitur utama.
*   **Tingkat Konversi Sukses:** Persentase CV yang berhasil diparsing dan dikonversi.
*   **Waktu Proses Rata-rata:** Waktu yang dibutuhkan dari unggah hingga hasil tersedia.
*   **Feedback Pengguna:** Kepuasan pengguna terhadap akurasi parsing dan kualitas output PPT.
*   **Jumlah Unduhan File:** Mengukur seberapa sering pengguna mengunduh Markdown dan PPTX.

## 7. Lingkup di Luar Proyek (Out of Scope - untuk fase awal)

*   Editor PPT lengkap di browser.
*   Fitur kolaborasi tim.
*   Dukungan untuk format CV selain PDF/DOCX (misalnya, ODT, HTML).
*   Integrasi dengan platform rekrutmen lain.
*   Fitur AI generatif untuk menulis ulang bagian CV.

## 8. Tahapan Pengembangan (Estimasi Awal)

*   **Fase 1 (MVP):**
    *   Frontend Unggah CV.
    *   Backend API & Integrasi Parser CV.
    *   Konversi ke Markdown & Generasi PPT (dengan template default sederhana).
    *   Unduh file Markdown & PPTX.
    *   Implementasi Task Queue.
*   **Fase 2 (Penyempurnaan):**
    *   Pratinjau Markdown & Edit Ringan.
    *   Pilihan Template PPT & Kustomisasi dasar.
    *   Peningkatan akurasi parser CV.
*   **Fase 3 (Pengembangan Lanjutan):**
    *   Fitur Login & Riwayat.
    *   Peningkatan UI/UX.
    *   Dukungan bahasa lain.
