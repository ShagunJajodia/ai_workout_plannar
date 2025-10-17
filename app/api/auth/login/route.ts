import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '@/lib/db'

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json()
    if (!username || !password) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

    const user = db.prepare('SELECT id, password_hash FROM users WHERE username = ?').get(username)
    if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })

    const ok = await bcrypt.compare(password, user.password_hash)
    if (!ok) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })

    const token = jwt.sign({ sub: user.id, username }, JWT_SECRET, { expiresIn: '7d' })

    const res = NextResponse.json({ ok: true })
    res.cookies.set({
      name: 'session',
      value: token,
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7,
    })
    return res
  } catch (err) {
    console.error('Login error', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
