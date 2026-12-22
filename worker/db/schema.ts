import { sql } from "drizzle-orm";
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core"; //Mengimport fungsi skema table & tipe data SQLite dari drizzle
// Mendifinisiakan tabel 'ruangan' yang akan di generet menjadi sql
export const ruangan = sqliteTable('ruangan', {
    id: integer('id').primaryKey({ autoIncrement: true}), //primary key integer yang akan bertambah otomatis, setiap ada data baru
    namaRuang: text('nama_ruang').notNull(), // pemtann 'namaRuang di typescirpt di simpan di kolom nama_ruang 
    kapasitas: integer('kapasitas').notNull(), //Menyimpan ruangan dalam bentuk bilangan bulat (integer)
    fasilitas: text('fasilitas').notNull(), // Menyimpan daftar fasilitas ruangan dalam bentuk text
    status: text('status').notNull().default('tersedia') //Mentimpan status ketersediaan ('tersedia' /'perbaikan') dengan nilai default 'tersedia' jika tidak di isi
})

export const users = sqliteTable('users', {
   id: integer('id').primaryKey({ autoIncrement: true}),
   nama: text('nama').notNull(),
   email: text('email').notNull().unique(),
   passwordHash: text('password_hash').notNull(),
   role: text('role', {enum: ['admin', 'peminjam']}).notNull().default('peminjam'),
   createdAt: text('created_at').notNull().default('CURRENT_TIMESTAMP')
})

export const peminjaman = sqliteTable('peminjaman', {
    id: integer('id').primaryKey({ autoIncrement: true}),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade'}),
    ruanganId: integer('ruangan_id').notNull().references(() => ruangan.id, { onDelete: 'cascade'}),
    tanggal: text('tanggal').notNull(),
    jamMulai: text('jam_mulai').notNull(),
    jamSelesai: text('jam_selesai').notNull(),
    keperluan: text('keperluan').notNull(),
    status: text('status', { enum: ['Menunggu', 'disetujuhi', 'ditolak']}).notNull().default('Menunggu'),
    createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`)
})