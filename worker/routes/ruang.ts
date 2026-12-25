import { Hono } from 'hono'
import { drizzle } from 'drizzle-orm/d1' // Penghubung Drizzle dengan database cloudflare D1
import { asc, eq, and } from 'drizzle-orm' // Operator Perbandingan sama dengan (=) untuk where
import { peminjaman, ruangan, users } from '../db/schema.ts' // Skema definisi table ruangan

// Inisialisasi sub-router dengan tipe Env agar c.env.DB dikenali TypeScript
const ruangApp = new Hono<{ Bindings: Env}>() 


function getWaktuWIB() {
  const now = new Date()

  const tanggal = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now) // format: YYYY-MM-DD

  const jam = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now) // format: HH:mm

  return { tanggal, jam }
}
// GET mengambil seluruh daftar ruangan
ruangApp.get('/', async (c) => {
    const db = drizzle(c.env.DB) // Membungkus koneksi D1 dengan drizzle
    const { tanggal: hariIni, jam: jamSekarang } = getWaktuWIB()
    const daftarRuangan = await db.select().from(ruangan) // Menjalankan query: SELECT * FROM ruangan

   const peminjamanHariIni = await db
    .select({
      ruanganId: peminjaman.ruanganId,
      namaPeminjam: users.nama,
      jamMulai: peminjaman.jamMulai,
      jamSelesai: peminjaman.jamSelesai,
    })
    .from(peminjaman)
    .innerJoin(users, eq(peminjaman.userId, users.id))
    .where(
      and(
        eq(peminjaman.tanggal, hariIni),
        eq(peminjaman.status, 'disetujuhi')
      )
    )
    .orderBy(asc(peminjaman.jamMulai))

  // 3. Gabungkan jadwal hari ini ke masing-masing ruangan
  const hasil = daftarRuangan.map((r) => {
    const jadwal = peminjamanHariIni.filter((p) => p.ruanganId === r.id)
    const aktif =
      jadwal.find(
        (p) => jamSekarang >= p.jamMulai && jamSekarang < p.jamSelesai
      ) || null

    return {
      ...r,
      sedangDipinjam: Boolean(aktif),
      peminjamAktif: aktif
        ? {
            namaPeminjam: aktif.namaPeminjam,
            jamMulai: aktif.jamMulai,
            jamSelesai: aktif.jamSelesai,
          }
        : null,
      jadwalHariIni: jadwal.map((p) => ({
        namaPeminjam: p.namaPeminjam,
        jamMulai: p.jamMulai,
        jamSelesai: p.jamSelesai,
      })),
    }
  })

  return c.json(hasil)
})
// POST menambah data ruangan baru
ruangApp.post('/', async (c) => {
    const db = drizzle(c.env.DB)
    const body = await c.req.json() //Membaca data json dari form frontend

    if (!body.namaRuang || !body.kapasitas || !body.fasilitas) { // validasi server, mencegah data kosong masuk ke database
        return c.json({ error: 'Nama ruang, kapasitas, dan fasilitas wajib disi'}, 400)
    }
    
    //menjalankan query inster into
    const [ruangBaru] = await db //enunggu proses eksekusi ke database
    .insert(ruangan) // Menambahkann ruangan
    .values({ // nilai yang ada di dalam ruangan
        namaRuang: body.namaRuang,
        kapasitas: Number(body.kapasitas), //memastikan tipe data tersimpan integer
        fasilitas: body.fasilitas,
        status: body.status || 'tersedia' //default status tersedia
    })
    .returning() //Mengemnbalikan data yang baru di buat

    return c.json(ruangBaru, 201) // Mengirimkan data baru beserta status http 201 (created)
}) 

// put Mengedit data sesuai id
ruangApp.put('/:id', async (c) => {
    const db = drizzle(c.env.DB)
    const id = Number(c.req.param('id')) // mengambil parameter: id dari string menjadi number
    const body = await c.req.json()

// menjalankan query UPDATE ruangan SET ... WHERE id = :id RETURNING *
    const [ruangUpdate] = await db 
    .update(ruangan) // Mengupdate ruangan
    .set({  //Menetapkan nilai baru pada kolom baris 
        namaRuang: body.namaRuang,
        kapasitas: Number(body.kapasitas),
        fasilitas: body.fasilitas,
        status: body.status,
    })
    .where(eq(ruangan.id ,id)) // filter hanya memperbarui baris dengan id yang sesuai
    .returning()
    // Jika id tidak di temukan di databse maka kirim respon http 404 notfound
    if (!ruangUpdate) {
        return c.json({ error: 'ruangan tidak di temukan'}, 404)
    }

    return c.json(ruangUpdate)
})
    //Delete Mengapus data berdasarkan id
ruangApp.delete('/:id', async (c) => {
    const db = drizzle(c.env.DB)
    const id = Number(c.req.param('id'))

    //Menjalankan query delete DELETE FROM ruangan WHERE id = :id RETURNING *
    const [ruanganDel] = await db
    .delete(ruangan)
    .where(eq(ruangan.id, id))
    .returning()

    // Validasi jika data yang dihapus ternyata sudah tidak ada
    if (!ruanganDel) {
        return c.json({ error: 'Ruangan tidak ditemukan'}, 404)
    }

    return c.json({ message: 'ruangan berhasil dihapus', data: ruanganDel})
})

export default ruangApp //Mengeksport sub-router agar bisa di panggil di index.ts