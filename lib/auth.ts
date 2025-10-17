import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'
import db from './db'
import bcrypt from 'bcryptjs'

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || '0000000000000000000000000000000000000000000000000000000000000000'
)

export async function signUp(username: string, email: string, password: string, name: string) {
  const hash = await bcrypt.hash(password, 10)
  
  try {
    const result = db.prepare(`
      INSERT INTO users (username, email, password_hash, name)
      VALUES (?, ?, ?, ?)
    `).run(username, email, hash, name)

    // Create empty profile for the new user
    db.prepare(`
      INSERT INTO profiles (user_id)
      VALUES (?)
    `).run(result.lastInsertRowid)

    return { success: true }
  } catch (error: any) {
    if (error.code === 'SQLITE_CONSTRAINT') {
      return { error: 'Username or email already exists' }
    }
    throw error
  }
}

export async function signIn(usernameOrEmail: string, password: string) {
  const user = db.prepare(`
    SELECT * FROM users
    WHERE username = ? OR email = ?
  `).get(usernameOrEmail, usernameOrEmail)

  if (!user) {
    return { error: 'Invalid credentials' }
  }

  const validPassword = await bcrypt.compare(password, user.password_hash)
  if (!validPassword) {
    return { error: 'Invalid credentials' }
  }

  // Create JWT token
  const token = await new SignJWT({ 
    id: user.id,
    username: user.username,
    role: user.role 
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('24h')
    .sign(JWT_SECRET)

  // Set HttpOnly cookie
  cookies().set('auth-token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 // 24 hours
  })

  return {
    success: true,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      role: user.role
    }
  }
}

export async function signOut() {
  cookies().delete('auth-token')
  return { success: true }
}

export async function getCurrentUser() {
  const token = cookies().get('auth-token')?.value
  
  if (!token) {
    return null
  }

  try {
    const verified = await jwtVerify(token, JWT_SECRET)
    const user = db.prepare(`
      SELECT id, username, email, name, role
      FROM users
      WHERE id = ?
    `).get(verified.payload.id)
    
    return user
  } catch {
    return null
  }
}

export async function getSession(req: NextRequest) {
  const token = req.cookies.get('auth-token')?.value

  if (!token) {
    return null
  }

  try {
    const verified = await jwtVerify(token, JWT_SECRET)
    return verified.payload
  } catch {
    return null
  }
}

export function requireAuth(handler: Function) {
  return async (req: NextRequest) => {
    const session = await getSession(req)
    if (!session) {
      return new Response('Unauthorized', { status: 401 })
    }
    return handler(req, session)
  }
}

export function requireRole(handler: Function, allowedRoles: string[]) {
  return requireAuth(async (req: NextRequest, session: any) => {
    if (!allowedRoles.includes(session.role)) {
      return new Response('Forbidden', { status: 403 })
    }
    return handler(req, session)
  })
}