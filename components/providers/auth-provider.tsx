'use client'

import { useEffect } from 'react'
import { useAuthStore } from '@/lib/stores/auth-store'
import { supabase } from '@/lib/supabase_tmp'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setLoading } = useAuthStore()

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then((res: any) => {
      const session = res?.data?.session
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const onChangeRes: any = supabase.auth.onAuthStateChange((event: any, session: any) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const subscription = onChangeRes?.data?.subscription

    return () => subscription?.unsubscribe()
  }, [setUser, setLoading])

  return <>{children}</>
}