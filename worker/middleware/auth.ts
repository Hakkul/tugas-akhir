import { createMiddleware } from 'hono/factory'
import { verify } from 'hono/jwt'
import { getCookie } from 'hono/cookie'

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

export const requreAdmin = createMiddleware<Env>(async (c, next) => {
    const token = getCookie(c, 'auth_token')
    if(!token) {
        return c.json({ error: 'Silahkan login dulu'}, 401)
    }

    try {
        const secret = c.env.JWT_SECRET || 'dev-secret-ganti-di-prodyction'
        const payload = await verify(token, secret, 'HS256')

        if (payload.role !== 'admin') {
            return c.json({ error: 'Akses ditolak. khusus admin'}, 403)
        }

        c.set('user', {
            id: Number(payload.sub),
            nama: String(payload.nama),
            email: String(payload.email),
            role: payload.role as 'admin' | 'peminjam',
        })

        await next()
    } catch {
        return c.json({ error: 'sesi tidak valid atau sudah habis'}, 401)
    }
})

export const requireAuth = createMiddleware<Env>(async (c, next) => {
    const token = getCookie(c, 'auth_token')
    if (!token) {
        return c.json({ error: 'Silahkan login dulu'}, 401)
    }

    try {
        const secret = c.env.JWT_SECRET || 'dev-secret-ganti-di-production'
        const payload = await verify(token, secret, 'HS256')

        c.set('user', {
            id: Number(payload.sub),
            nama: String(payload.nama),
            email: String(payload.email),
            role: payload.role as 'admin' | 'peminjam'
        })

        await next()
    } catch {
        return c.json({ error: 'sesi tidak valid/sudah habis'}, 401)

    }
})