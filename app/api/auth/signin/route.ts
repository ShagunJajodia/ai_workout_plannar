import { NextResponse } from 'next/server'
import { signIn } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json()
    const result = await signIn(email, password)
    if ((result as any).error) {
      return NextResponse.json({ error: (result as any).error }, { status: 401 })
    }
    return NextResponse.json({ success: true, user: (result as any).user })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 })
  }
}
