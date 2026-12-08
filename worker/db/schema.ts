import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const ruangan = sqliteTable('ruangan', {
    id: integer('id').primaryKey({ autoIncrement: true}),
    namaRuang: text('nama_ruang').notNull(),
    kapasitas: integer('kapasitas').notNull(),
    fasilitas: text('fasilitas').notNull(),
    status: text('status').notNull().default('tersedia')
})