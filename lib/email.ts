import 'server-only'
import type { EstimateInput } from './estimate-schema'
import { estimateOptions, site } from './site'

export type EstimatePhoto = { filename: string; contentType: string; content: Buffer }

export class EmailNotConfiguredError extends Error {}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

function serviceNames(ids: string[]) {
  return ids.map((id) => estimateOptions.find((s) => s.id === id)?.name ?? id).join(', ')
}

function buildEmail(data: EstimateInput) {
  const rows: [string, string][] = [
    ['Name', data.name],
    ['Phone', data.phone],
    ['Email', data.email || '—'],
    ['Address', data.address],
    ['Services', serviceNames(data.services)],
    ['Details', data.details || '—'],
  ]
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n')
  const html = `<h2>New estimate request</h2><table cellpadding="6">${rows
    .map(([k, v]) => `<tr><th align="left" valign="top">${k}</th><td>${escapeHtml(v).replace(/\n/g, '<br>')}</td></tr>`)
    .join('')}</table>`
  return { subject: `Estimate request: ${data.name} — ${serviceNames(data.services)}`, text, html }
}

/**
 * Sends the estimate request. Wired for Resend's REST API by default:
 * set RESEND_API_KEY, ESTIMATE_TO_EMAIL and ESTIMATE_FROM_EMAIL (a verified sender).
 * Swap the fetch call below to use a different provider.
 */
export async function sendEstimateEmail(data: EstimateInput, photos: EstimatePhoto[]) {
  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.ESTIMATE_TO_EMAIL
  const from = process.env.ESTIMATE_FROM_EMAIL ?? `${site.shortName} <onboarding@resend.dev>`

  if (!apiKey || !to) {
    if (process.env.NODE_ENV !== 'production') {
      console.info('[estimate] Email service not configured; request logged instead:', {
        ...data,
        photos: photos.map((p) => `${p.filename} (${p.content.length} bytes)`),
      })
      return { delivered: false }
    }
    throw new EmailNotConfiguredError('Email service is not configured')
  }

  const { subject, text, html } = buildEmail(data)
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: to.split(',').map((s) => s.trim()),
      reply_to: data.email || undefined,
      subject,
      text,
      html,
      attachments: photos.map((p) => ({ filename: p.filename, content: p.content.toString('base64') })),
    }),
  })

  if (!res.ok) {
    throw new Error(`Email provider responded ${res.status}`)
  }
  return { delivered: true }
}
