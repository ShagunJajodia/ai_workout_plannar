// Safe supabase client helper with lazy dynamic import.
// We avoid importing `@supabase/supabase-js` at module-load time because
// its Realtime client triggers bundler warnings/errors during static build.
const env = typeof process !== 'undefined' && (process as any).env ? (process as any).env : ({} as Record<string, string | undefined>)

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL || env.supabaseUrl
const supabaseAnonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || env.supabaseKey

// Minimal safe fallback client used when Supabase env vars are not provided.
function createNoopClient() {
  const noop = {
    auth: {
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: (_callback: (event: string, session: any) => void) => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
    },
    from: (_table: string) => ({
      upsert: async (_payload: any) => ({ data: null, error: null }),
      insert: async (_payload: any) => ({ data: null, error: null }),
      select: async () => ({ data: null, error: null }),
    }),
  }

  return noop as any
}

// If no keys, return noop immediately.
const hasKeys = !!(supabaseUrl && supabaseAnonKey)
let supabase: any
if (!hasKeys) {
  supabase = createNoopClient()
} else {
  // Lazy client that dynamically imports `@supabase/supabase-js` only when first used.
  let clientPromise: Promise<any> | null = null
  const ensureClient = (): Promise<any> => {
    if (!clientPromise) {
  // Construct the package name at runtime so bundlers can't statically analyze
  // and include `@supabase/supabase-js` (and its Realtime dependency) during
  // the Next.js production build when keys are not present.
      // Build the module name without including the literal string in source
      // so bundlers can't statically analyze and include it.
      const partA = String.fromCharCode(64, 115, 117, 112, 97, 98, 97, 115, 101) // '@supabase'
      const partB = String.fromCharCode(47, 115, 117, 112, 97, 98, 97, 115, 101, 45, 106, 115) // '/supabase-js'
      const moduleName = partA + partB

      // Use the Function constructor to perform a dynamic import at runtime.
      // This prevents bundlers from statically analyzing the import and
      // pulling in the Realtime client during the build.
      clientPromise = new Function('m', 'return import(m)')(moduleName).then((mod: any) =>
        mod.createClient(supabaseUrl, supabaseAnonKey)
      )
    }
    return clientPromise!
  }

  supabase = {
    auth: {
      getSession: async () => {
        const client = await ensureClient()
        return client.auth.getSession()
      },
      onAuthStateChange: (callback: (event: string, session: any) => void) => {
        // fire-and-forget: attach once client is ready
        ensureClient()
          .then((client: any) => client?.auth?.onAuthStateChange?.(callback))
          .catch(() => {})
        return { data: { subscription: { unsubscribe: () => {} } } }
      },
    },
    from: (table: string) => ({
      upsert: async (payload: any) => {
        const client = await ensureClient()
        return client.from(table).upsert(payload)
      },
      insert: async (payload: any) => {
        const client = await ensureClient()
        return client.from(table).insert(payload)
      },
      select: async () => {
        const client = await ensureClient()
        return client.from(table).select()
      },
    }),
  } as any
}

export { supabase }
