import { Resend } from 'resend'

/**
 * Vercel serverless contact handler backed by Resend.
 * Includes honeypot bot protection, field/email validation, and IP rate limiting.
 */
interface ContactRequestBody {
  name?: string
  email?: string
  message?: string
  website?: string // honeypot field
}

interface ApiRequest {
  method?: string
  headers?: Record<string, string | string[] | undefined>
  body?: ContactRequestBody
}

interface ApiResponse {
  status: (code: number) => ApiResponse
  json: (payload: Record<string, unknown>) => void
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX_REQUESTS = 5
const ipRequests = new Map<string, number[]>()

function getClientIp(req: ApiRequest): string {
  const forwarded = req.headers?.['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim()
  }
  const realIp = req.headers?.['x-real-ip']
  if (typeof realIp === 'string' && realIp.length > 0) {
    return realIp.trim()
  }
  return 'unknown'
}

function isRateLimited(ip: string, now: number): boolean {
  const recent = (ipRequests.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS)
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipRequests.set(ip, recent)
    return true
  }
  recent.push(now)
  ipRequests.set(ip, recent)
  return false
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const { name, email, message, website } = req.body ?? {}

  // Silently accept honeypot bot submissions
  if (website && website.trim().length > 0) {
    res.status(200).json({ ok: true })
    return
  }

  const trimmedName = name?.trim() ?? ''
  const trimmedEmail = email?.trim() ?? ''
  const trimmedMessage = message?.trim() ?? ''

  if (!trimmedName || !trimmedEmail || !trimmedMessage) {
    res.status(400).json({ error: 'Name, email, and message are required.' })
    return
  }
  if (trimmedName.length > 100 || trimmedEmail.length > 160 || trimmedMessage.length > 4000) {
    res.status(400).json({ error: 'Input exceeds maximum allowed length.' })
    return
  }
  if (!EMAIL_RE.test(trimmedEmail)) {
    res.status(400).json({ error: 'Please provide a valid email address.' })
    return
  }
  if (isRateLimited(getClientIp(req), Date.now())) {
    res.status(429).json({ error: 'Too many dispatches sent recently. Please try again later.' })
    return
  }

  const apiKey = process.env.RESEND_API_KEY?.trim()
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim()
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || 'onboarding@resend.dev'

  if (!apiKey || !toEmail) {
    res.status(503).json({ error: 'Email service is not configured yet.' })
    return
  }

  const resend = new Resend(apiKey)
  const { error } = await resend.emails.send({
    from: fromEmail,
    to: toEmail,
    replyTo: trimmedEmail,
    subject: `Lookout Cabin Portfolio Message from ${trimmedName}`,
    text: `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\n${trimmedMessage}`,
  })

  if (error) {
    console.error('[api/contact] Resend error:', error)
    res.status(502).json({ error: error.message || 'Failed to send message.' })
    return
  }

  res.status(200).json({ ok: true })
}
