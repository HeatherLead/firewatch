import { Resend } from 'resend'

/**
 * Minimal Vercel serverless contact handler stub.
 * Full form validation, honeypot, and rate limiting will be wired in Phase 4.5.
 */
interface ContactRequestBody {
  name?: string
  email?: string
  message?: string
  website?: string // honeypot field
}

interface ApiRequest {
  method?: string
  body?: ContactRequestBody
}

interface ApiResponse {
  status: (code: number) => ApiResponse
  json: (payload: Record<string, unknown>) => void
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

  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    res.status(400).json({ error: 'Name, email, and message are required.' })
    return
  }

  const apiKey = process.env.RESEND_API_KEY
  const toEmail = process.env.CONTACT_TO_EMAIL
  const fromEmail = process.env.CONTACT_FROM_EMAIL ?? 'onboarding@resend.dev'

  if (!apiKey || !toEmail) {
    res.status(503).json({ error: 'Email service is not configured yet.' })
    return
  }

  const resend = new Resend(apiKey)
  const { error } = await resend.emails.send({
    from: fromEmail,
    to: toEmail,
    replyTo: email.trim(),
    subject: `Lookout Cabin Portfolio Message from ${name.trim()}`,
    text: `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`,
  })

  if (error) {
    res.status(502).json({ error: 'Failed to send message.' })
    return
  }

  res.status(200).json({ ok: true })
}
