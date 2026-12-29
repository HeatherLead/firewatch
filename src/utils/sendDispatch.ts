import { PROFILE } from '@/content/profile'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface Dispatch {
  name: string
  email: string
  message: string
  /** Honeypot, empty for people */
  website: string
}

/** What is wrong with the form, or null. */
export function checkDispatch({ name, email, message }: Dispatch): string | null {
  if (!name.trim() || !email.trim() || !message.trim()) return 'Please fill in your name, email, and message.'
  if (!EMAIL_RE.test(email.trim())) return 'Please enter a valid email address.'
  return null
}

/** Sends the message. Returns null once it is delivered, otherwise an error to show. */
export async function sendDispatch({ name, email, message, website }: Dispatch): Promise<string | null> {
  const fallback = `Your message was not sent. Please write to ${PROFILE.email} instead.`
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim(), website }),
    })
    if (response.ok) return null
    // 400 and 429 explain what the visitor can do; other errors are ours
    if (response.status !== 400 && response.status !== 429) return fallback
    const data = (await response.json().catch(() => ({}))) as { error?: string }
    return data.error ?? fallback
  } catch {
    return fallback
  }
}
