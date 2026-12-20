import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase URL and Anon Key are missing. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env.local file.')
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
let activeTeamId = ''

export function setActiveTeamId(teamId) {
  if (typeof teamId === 'string' && UUID_RE.test(teamId.trim())) {
    activeTeamId = teamId.trim()
  }
}

function resolveTeamIdHeader() {
  if (activeTeamId) return activeTeamId
  if (typeof window !== 'undefined') {
    const m = window.location.pathname.match(/^\/m\/([0-9a-f-]{36})/i)
    if (m && UUID_RE.test(m[1])) {
      return m[1]
    }
  }
  return ''
}

const scopedFetch = (input, init = {}) => {
  const tid = resolveTeamIdHeader()
  if (!tid) return fetch(input, init)
  const headers = new Headers(init.headers || {})
  if (!headers.has('x-team-id')) {
    headers.set('x-team-id', tid)
  }
  return fetch(input, { ...init, headers })
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder',
  {
    global: {
      fetch: scopedFetch,
    },
  }
)
