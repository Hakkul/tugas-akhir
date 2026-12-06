├── src/                        # Kode sumber Frontend (Vue 3)
│   ├── assets/css/app.css      # Styling CSS khusus komponen utama
│   ├── App.vue                 # Komponen utama (Logika fetch & tampilan UI)
│   ├── main.ts                 # Titik masuk (Entry point) aplikasi Vue
│   └── style.css               # CSS global (Reset margin & font dasar)
├── worker/                     # Kode sumber Backend (Hono)
│   ├── routes/
│   │   └── ruang.ts            # Endpoint khusus data ruangan (/api/ruangan)
│   └── index.ts                # Server utama Hono & pengatur rute
├── index.html                  # Kerangka HTML tunggal (wadah #app)
├── package.json                # Daftar library/dependensi & perintah script (pnpm)
├── pnpm-lock.yaml              # Pengunci versi paket agar konsisten di semua perangkat
├── vite.config.ts              # Konfigurasi server dev & penggabung frontend dan backend
 plugin Vue + Cloudflare
├── wrangler.json               # Konfigurasi deployment & binding Cloudflare Workers
├── tsconfig*.json              # Aturan TypeScript terpisah untuk Browser, Node, & Worker
└── .gitignore                  # Daftar file/folder yang dikecualikan dari Git