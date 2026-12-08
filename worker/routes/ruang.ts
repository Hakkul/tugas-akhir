import { Hono } from 'hono'
import { drizzle } from 'drizzle-orm/d1'
import { eq } from 'drizzle-orm'
import { ruangan } from '../db/schema.ts'

const ruangApp = new Hono<{ Bindings: Env}>()

ruangApp.get('/', async (c) => {
    const db = drizzle(c.env.DB)
    const hasil = await db.select().from(ruangan)
    return c.json(hasil)
})

ruangApp.post('/', async (c) => {
    const db = drizzle(c.env.DB)
    const body = await c.req.json()

    if (!body.namaRuang || !body.kapasitas || !body.fasilitas) {
        return c.json({ eror: 'Nama ruang, kapasitas, dan fasilitas wajib disi'}, 400)
    }

    const [ruangBaru] = await db
    .insert(ruangan)
    .values({
        namaRuang: body.namaRuang,
        kapasitas: Number(body.kapasitas),
        fasilitas: body.fasilitas,
        status: body.status || 'tersedia'
    })
    .returning()

    return c.json(ruangBaru, 201)
}) 

ruangApp.put('/:id', async (c) => {
    const db = drizzle(c.env.DB)
    const id = Number(c.req.param('id'))
    const body = await c.req.json()

    const [ruangUpdate] = await db
    .update(ruangan)
    .set({
        namaRuang: body.namaRuang,
        kapasitas: Number(body.kapasitas),
        fasilitas: body.fasilitas,
        status: body.status,
    })
    .where(eq(ruangan.id ,id))
    .returning()

    if (!ruangUpdate) {
        return c.json({ error: 'ruangan tidak di temukan'}, 404)
    }

    return c.json(ruangUpdate)
})

ruangApp.delete('/:id', async (c) => {
    const db = drizzle(c.env.DB)
    const id = Number(c.req.param('id'))

    const [ruanganDel] = await db
    .delete(ruangan)
    .where(eq(ruangan.id, id))
    .returning()

    if (!ruanganDel) {
        return c.json({ error: 'Ruangan tidak ditemukan'}, 404)
    }

    return c.json({ message: 'ruangan berhasil dihapus', data: ruanganDel})
})

export default ruangApp