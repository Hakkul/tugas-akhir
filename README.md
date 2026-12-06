# Sistem Peminjaman Ruang (Tugas Akhir)

Aplikasi berbasis web untuk mengelola data ruangan serta proses pengajuan dan persetujuan peminjaman ruangan secara terintegrasi.

## Teknologi yang Digunakan
* **Frontend:** Vue 3 (Composition API), TypeScript, CSS Murni
* **Backend:** Hono (TypeScript)
* **Runtime & Hosting:** Cloudflare Workers
* **Database (Rencana Progress 2):** Cloudflare D1 & Drizzle ORM
* **Build Tool & Package Manager:** Vite & pnpm

---

## Status Pengembangan (Roadmap TA)

- [x] **Progress 1:** Setup arsitektur Fullstack (Vue 3 + Hono + Cloudflare Workers), konfigurasi CSS murni, dan integrasi API (`/api/testing` & `/api/ruangan` dengan data dummy).
- [ ] **Progress 2:** Integrasi database Cloudflare D1 + Drizzle ORM dan fitur CRUD data ruangan.
- [ ] **Progress 3:** Sistem autentikasi (Login/Register) dan pembagian hak akses (*Role* Admin & Peminjam).
- [ ] **Progress 4:** Fitur pengajuan peminjaman ruang, validasi jadwal bentrok, dan persetujuan (*Approve/Reject*).
- [ ] **Progress 5:** Halaman riwayat peminjaman, filter status/tanggal, dan penyempurnaan antarmuka (UI/UX).
- [ ] **Tahap 6 (TA):** *Deployment* penuh ke Cloudflare, pengujian sistem, dan penyusunan laporan Tugas Akhir.
- [ ] **Tahap 7 (Presentasi):** Persiapan slide dan demo sidang Tugas Akhir.

---