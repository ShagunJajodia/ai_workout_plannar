import { NextResponse } from 'next/server'
import { signUp, signIn } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { email, password, name } = body
    const result = await signUp(email, email, password, name)
    if ((result as any).error) {
      return NextResponse.json({ error: (result as any).error }, { status: 400 })
    }

    const signInResult = await signIn(email, password)
    if ((signInResult as any).error) {
      return NextResponse.json({ error: (signInResult as any).error }, { status: 400 })
    }

    return NextResponse.json({ success: true, user: (signInResult as any).user })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 })
  }
}
