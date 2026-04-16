import type { IncomingMessage, ServerResponse } from 'http'
import { z } from 'zod'

// ── Schema ────────────────────────────────────────────────────────────────────

const ALLOWED_TYPES = new Set([
  'lesson_start',
  'step_view',
  'lesson_complete',
  'lesson_exit',
  'feedback_submitted',
])

const EventSchema = z
  .object({
    type: z.string().max(50),
    lessonId: z.string().max(100),
    version: z.number().int().min(1).max(99),
    timestamp: z.number().int().positive(),
  })
  .passthrough() // allow extra fields like stepIndex, dwellTimeMs, etc.

const BodySchema = z.object({
  events: z.array(EventSchema).min(1).max(20),
})

// ── Rate limiting (in-memory, per function instance) ─────────────────────────
// Combined with client-side batching (max 5 events/min) this is sufficient.

const ipCounts = new Map<string, { count: number; resetAt: number }>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = ipCounts.get(ip)
  if (!entry || entry.resetAt < now) {
    ipCounts.set(ip, { count: 1, resetAt: now + 60_000 })
    return false
  }
  if (entry.count >= 60) return true
  entry.count++
  return false
}

// ── Partial IP mask for storage (GDPR best-practice) ─────────────────────────

function maskIp(ip: string): string {
  if (ip.includes('.')) {
    // IPv4 — keep first octet only: 192.168.1.1 → 192.*.*.*
    return ip.split('.')[0] + '.*.*.*'
  }
  // IPv6 — keep first group only
  return ip.split(':')[0] + ':*:*:*:*:*:*:*'
}

// ── Storage — KV with console.log fallback ────────────────────────────────────

async function storeEvents(events: object[]): Promise<void> {
  try {
    const { kv } = await import('@vercel/kv')
    const serialized = events.map(e => JSON.stringify(e))
    await kv.lpush('analytics:events', ...serialized)
    // Keep only the latest 50 000 events to avoid unbounded growth
    await kv.ltrim('analytics:events', 0, 49_999)
  } catch {
    // KV not configured — write structured logs (visible in Vercel dashboard)
    for (const event of events) {
      console.log(JSON.stringify({ _src: 'analytics', ...event }))
    }
  }
}

// ── Handler ───────────────────────────────────────────────────────────────────

type Req = IncomingMessage & { body?: unknown }

export default async function handler(req: Req, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Method not allowed' }))
    return
  }

  const ip =
    (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ?? 'unknown'

  if (isRateLimited(ip)) {
    // Return 200 — analytics errors must never surface to the user
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ ok: true }))
    return
  }

  const parse = BodySchema.safeParse(req.body)
  if (!parse.success) {
    // Silently accept — bad payloads are just ignored
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ ok: true }))
    return
  }

  const events = parse.data.events
    .filter(e => ALLOWED_TYPES.has(e.type))
    .map(e => ({ ...e, _ip: maskIp(ip), _receivedAt: Date.now() }))

  if (events.length > 0) {
    await storeEvents(events)
  }

  res.writeHead(200, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ ok: true }))
}
