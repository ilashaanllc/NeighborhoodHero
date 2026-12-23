import 'server-only'

const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const MIN_FILL_MS = 3000
const LINK = /https?:\/\/|www\.|\[url/gi

/** Per server instance, so it slows floods down rather than enforcing an exact global limit. */
const hits = new Map<string, number[]>()

export function isRateLimited(ip: string, now = Date.now()) {
  if (hits.size > 5000) {
    for (const [key, times] of hits) if (now - times[times.length - 1] > WINDOW_MS) hits.delete(key)
  }
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent)
    return true
  }
  hits.set(ip, [...recent, now])
  return false
}

/** Browsers always send Origin on a POST; scripts posting straight to the API usually don't. */
export function isSameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  if (!origin || !host) return false
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

export function clientIp(request: Request) {
  return request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
}

export function filledTooFast(elapsed: FormDataEntryValue | null) {
  const ms = Number(elapsed)
  return !Number.isFinite(ms) || ms < MIN_FILL_MS
}

export function looksLikeSpam(name: string, details: string) {
  return (name.match(LINK)?.length ?? 0) > 0 || (details.match(LINK)?.length ?? 0) > 2
}
