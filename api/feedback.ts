import type { IncomingMessage, ServerResponse } from 'http'
import { z } from 'zod'

// ── Schema (mirrors src/schemas/feedbackSchema.ts) ────────────────────────────

const FeedbackSchema = z.object({
  lessonId: z.string().max(100),
  version: z.number().int().min(1).max(99),
  stepIndex: z.number().int().min(0).max(999),
  feedbackType: z.enum(['confusing', 'error', 'suggestion']),
  message: z.string().max(500).optional(),
  timestamp: z.number().int().positive(),
})

type Feedback = z.infer<typeof FeedbackSchema>

// ── Rate limiting — 5 submissions per IP per minute ───────────────────────────
// Mirrors the client-side limit in useFeedbackRateLimit.ts

const ipCounts = new Map<string, { count: number; resetAt: number }>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = ipCounts.get(ip)
  if (!entry || entry.resetAt < now) {
    ipCounts.set(ip, { count: 1, resetAt: now + 60_000 })
    return false
  }
  if (entry.count >= 5) return true
  entry.count++
  return false
}

// ── Storage — KV with console.log fallback ────────────────────────────────────

async function storeFeedback(record: Feedback & { _receivedAt: number }): Promise<void> {
  try {
    const { kv } = await import('@vercel/kv')
    await kv.lpush('feedback:submissions', JSON.stringify(record))
    // Keep the latest 10 000 feedback entries
    await kv.ltrim('feedback:submissions', 0, 9_999)
  } catch {
    // KV not configured — write to function logs (visible in Vercel dashboard)
    console.log(JSON.stringify({ _src: 'feedback', ...record }))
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
    res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '60' })
    res.end(JSON.stringify({ error: 'Prea multe cereri. Încearcă din nou peste un minut.' }))
    return
  }

  const parse = FeedbackSchema.safeParse(req.body)
  if (!parse.success) {
    res.writeHead(400, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Date invalide' }))
    return
  }

  const record = {
    ...parse.data,
    _receivedAt: Date.now(),
  }

  await storeFeedback(record)

  res.writeHead(200, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ ok: true }))
}
