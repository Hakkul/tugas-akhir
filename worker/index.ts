// mengimport backend hono
import { Hono } from 'hono'
// mengimport endpoint api dari ruang ts
import ruangApp from './routes/ruang.ts'
import authApp from './routes/auth.ts'
import peminjamanApp from './routes/peminjaman.ts'

// variable untuk mengaktifkan hono
const server = new Hono()

// endpoint untuk testing
server.get('/api/testing', (c) => {
    return c.json({
        status: 'ok',
        message: 'Backend aktiv'
    })
})

// untuk mengarahkan ke ruangApp yang telah di import
server.route('/api/ruangan', ruangApp)
server.route('/api/auth', authApp)
server.route('/api/peminjaman', peminjamanApp)

// mengeksport default hono, agar bisa berjalan
export default server