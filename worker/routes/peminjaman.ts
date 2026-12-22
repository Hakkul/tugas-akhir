import { Hono } from 'hono'
import { drizzle } from 'drizzle-orm/d1'
import { and, desc, eq, gt, lt, ne } from 'drizzle-orm'
import { peminjaman, ruangan, users } from '../db/schema.ts'
import { requireAuth, requreAdmin } from '../middleware/auth.ts'

// Definisi tipe Environment Cloudflare Workers & variabel context Hono
type Env = {
    Bindings: {
        DB: D1Database
        JWT_SECRET?: string
    }
    Variables: {
        user: {
            id: number
            nama: string
            email: string
            role: 'admin' | 'peminjam'
        }
    }
}

export const peminjamanRoute = new Hono<Env>()

// 1. GET /api/peminjaman
// Admin melihat semua pengajuan, dan peminjam hanya melihat miliknya sendiri
peminjamanRoute.get('/', requireAuth, async (c) => {
    const db = drizzle(c.env.DB)
    const user = c.get('user')

    // Join tabel peminjaman dengan users & ruangan agar nama peminjam dan nama ruangan ikut tampil
    const baseQuery = db
        .select({
            id: peminjaman.id,
            userId: peminjaman.userId,
            namaPeminjam: users.nama,
            ruanganId: peminjaman.ruanganId,
            namaRuang: ruangan.namaRuang,
            tanggal: peminjaman.tanggal,
            jamMulai: peminjaman.jamMulai,
            jamSelesai: peminjaman.jamSelesai,
            keperluan: peminjaman.keperluan,
            status: peminjaman.status,
            createdAt: peminjaman.createdAt,
        })
        .from(peminjaman)
        .innerJoin(users, eq(peminjaman.userId, users.id))
        .innerJoin(ruangan, eq(peminjaman.ruanganId, ruangan.id))

    const rows = user.role === 'admin'
        ? await baseQuery.orderBy(desc(peminjaman.createdAt))
        : await baseQuery
            .where(eq(peminjaman.userId, user.id))
            .orderBy(desc(peminjaman.createdAt))

    return c.json(rows)
})

// 2. POST /api/peminjaman
// Mengajukan peminjaman baru sekaligus mengecek bentrok jadwal
peminjamanRoute.post('/', requireAuth, async (c) => {
    const db = drizzle(c.env.DB)
    const user = c.get('user')
    const body = await c.req.json<{
        ruanganId: number
        tanggal: string
        jamMulai: string
        jamSelesai: string
        keperluan: string
    }>()

    const { ruanganId, tanggal, jamMulai, jamSelesai, keperluan } = body

    // Validasi input wajib
    if (!ruanganId || !tanggal || !jamMulai || !jamSelesai || !keperluan?.trim()) {
        return c.json({ error: 'Semua field wajib diisi' }, 400)
    }

    // Validasi urutan jam
    if (jamMulai >= jamSelesai) {
        return c.json({ error: 'Jam selesai harus lebih besar dari jam mulai' }, 400)
    }

    // Pastikan ruangan ada dan statusnya 'tersedia'
    const [targetRuang] = await db
        .select()
        .from(ruangan)
        .where(eq(ruangan.id, Number(ruanganId)))

    if (!targetRuang) {
        return c.json({ error: 'Ruangan tidak ditemukan' }, 404)
    }
    if (targetRuang.status !== 'tersedia') {
        return c.json({ error: 'Ruangan sedang dalam perbaikan / tidak tersedia' }, 400)
    }

    // Cek bentrok jadwal dengan logika interval overlap:
    // (mulaiLama < selesaiBaru) AND (selesaiLama > mulaiBaru)
    // Status 'ditolak' dikecualikan agar slot jamnya bisa dipakai ulang
    const bentrok = await db
        .select({ id: peminjaman.id })
        .from(peminjaman)
        .where(
            and(
                eq(peminjaman.ruanganId, Number(ruanganId)),
                eq(peminjaman.tanggal, tanggal),
                ne(peminjaman.status, 'ditolak'),
                lt(peminjaman.jamMulai, jamSelesai),
                gt(peminjaman.jamSelesai, jamMulai)
            )
        )

    if (bentrok.length > 0) {
        return c.json({ error: 'Jadwal bentrok! Ruangan sudah dipinjam pada jam tersebut' }, 409)
    }

    // Simpan pengajuan baru dengan status awal 'menunggu'
    const [created] = await db
        .insert(peminjaman)
        .values({
            userId: user.id,
            ruanganId: Number(ruanganId),
            tanggal,
            jamMulai,
            jamSelesai,
            keperluan: keperluan.trim(),
            status: 'Menunggu',
        })
        .returning()

    return c.json(created, 201)
})

// 3. PATCH /api/peminjaman/:id/status
// Khusus Admin untuk menyetujui atau menolak pengajuan
peminjamanRoute.patch('/:id/status', requreAdmin, async (c) => {
    const db = drizzle(c.env.DB)
    const id = Number(c.req.param('id'))
    const { status } = await c.req.json<{ status: 'disetujuhi' | 'ditolak' }>()

    if (status !== 'disetujuhi' && status !== 'ditolak') {
        return c.json({ error: 'Status harus disetujui atau ditolak' }, 400)
    }

    const [updated] = await db
        .update(peminjaman)
        .set({ status })
        .where(eq(peminjaman.id, id))
        .returning()

    if (!updated) {
        return c.json({ error: 'Data peminjaman tidak ditemukan' }, 404)
    }

    return c.json(updated)
})

// 4. DELETE /api/peminjaman/:id
// Membatalkan/menghapus peminjaman
peminjamanRoute.delete('/:id', requireAuth, async (c) => {
    const db = drizzle(c.env.DB)
    const user = c.get('user')
    const id = Number(c.req.param('id'))

    const [target] = await db
        .select()
        .from(peminjaman)
        .where(eq(peminjaman.id, id))

    if (!target) {
        return c.json({ error: 'Data peminjaman tidak ditemukan' }, 404)
    }

    // Peminjam hanya boleh menghapus miliknya sendiri yang statusnya masih 'menunggu'
    if (user.role !== 'admin') {
        if (target.userId !== user.id) {
            return c.json({ error: 'Tidak boleh menghapus peminjaman milik orang lain' }, 403)
        }
        if (target.status !== 'Menunggu') {
            return c.json({ error: 'Peminjaman yang sudah diproses tidak bisa dibatalkan' }, 400)
        }
    }

    await db.delete(peminjaman).where(eq(peminjaman.id, id))
    return c.json({ message: 'Peminjaman berhasil dihapus' })
})

export default peminjamanRoute