import { Hono } from 'hono'
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import { sign, verify } from 'hono/jwt'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import { users } from '../db/schema.ts'
import { hashPassword, verifyPassword } from '../utils/password.ts'

type Bindings = {
  DB: D1Database
  JWT_SECRET?: string
}

const COOKIE_NAME = 'auth_token'
const authApp = new Hono<{ Bindings: Bindings }>()

function getSecret(env: Bindings): string {
  return env.JWT_SECRET || 'dev-secret-ganti-di-production'
}

// POST /api/auth/register
authApp.post('/register', async (c) => {
  const body = await c.req.json<{
    nama?: string
    email?: string
    password?: string
  }>()

  const nama = body.nama?.trim()
  const email = body.email?.trim().toLowerCase()
  const password = body.password

  if (!nama || !email || !password) {
    return c.json({ error: 'Nama, email, dan password wajib diisi.' }, 400)
  }
  if (password.length < 6) {
    return c.json({ error: 'Password minimal 6 karakter.' }, 400)
  }

  const db = drizzle(c.env.DB)
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).get()
  if (existing) {
    return c.json({ error: 'Email sudah terdaftar.' }, 409)
  }

  const passwordHash = await hashPassword(password)
  const [created] = await db
    .insert(users)
    .values({ nama, email, passwordHash, role: 'peminjam' })
    .returning({
      id: users.id,
      nama: users.nama,
      email: users.email,
      role: users.role,
    })

  return c.json({ user: created }, 201)
})

// POST /api/auth/login
authApp.post('/login', async (c) => {
  const body = await c.req.json<{ email?: string; password?: string }>()
  const email = body.email?.trim().toLowerCase()
  const password = body.password

  if (!email || !password) {
    return c.json({ error: 'Email dan password wajib diisi.' }, 400)
  }

  const db = drizzle(c.env.DB)
  const user = await db.select().from(users).where(eq(users.email, email)).get()
  if (!user) {
    return c.json({ error: 'Email atau password salah.' }, 401)
  }

  const valid = await verifyPassword(password, user.passwordHash)
  if (!valid) {
    return c.json({ error: 'Email atau password salah.' }, 401)
  }

  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 // 24 jam
  const token = await sign(
    { sub: user.id, nama: user.nama, email: user.email, role: user.role, exp },
    getSecret(c.env),
    'HS256'
  )

  setCookie(c, COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'Lax',
    path: '/',
    maxAge: 60 * 60 * 24,
  })

  return c.json({
    user: { id: user.id, nama: user.nama, email: user.email, role: user.role },
  })
})

// GET /api/auth/me
authApp.get('/me', async (c) => {
  const token = getCookie(c, COOKIE_NAME)
  if (!token) {
    return c.json({ user: null }, 401)
  }

  try {
    const payload = await verify(token, getSecret(c.env), 'HS256')
    return c.json({
      user: {
        id: payload.sub,
        nama: payload.nama,
        email: payload.email,
        role: payload.role,
      },
    })
  } catch {
    return c.json({ user: null }, 401)
  }
})

// POST /api/auth/logout
authApp.post('/logout', (c) => {
  deleteCookie(c, COOKIE_NAME, { path: '/' })
  return c.json({ ok: true })
})

export default authApp