# Sistem Peminjaman Ruang (Tugas Akhir)

Aplikasi berbasis web untuk mengelola data ruangan serta proses pengajuan dan persetujuan peminjaman ruangan secara terintegrasi.

## Teknologi yang Digunakan
* **Frontend:** Vue 3 (Composition API), TypeScript, CSS Murni
* **Backend:** Hono (TypeScript)
* **Runtime & Hosting:** Cloudflare Workers
* **Database (Rencana Progress 2):** Cloudflare D1 & Drizzle ORM
* **Build Tool & Package Manager:** Vite & pnpm
* **Autentikasi & Keamanan:** PBKDF2-SHA256 (Web Crypto API), JWT (`hono/jwt`), HTTP-only Cookie, & Role-Based Access Control (Admin / Peminjam)

---