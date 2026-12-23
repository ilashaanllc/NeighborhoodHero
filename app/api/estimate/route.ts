import { NextResponse } from 'next/server'
import { EmailNotConfiguredError, sendEstimateEmail, type EstimatePhoto } from '@/lib/email'
import { PHOTO_LIMITS, estimateSchema, fieldErrors } from '@/lib/estimate-schema'
import { site } from '@/lib/site'
import { clientIp, filledTooFast, isRateLimited, isSameOrigin, looksLikeSpam } from '@/lib/spam'

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 403 })
  }
  if (isRateLimited(clientIp(request))) {
    return NextResponse.json(
      { error: `Too many requests. Please wait a few minutes or call ${site.phoneDisplay}.` },
      { status: 429 },
    )
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  if (String(form.get('nh_leave_empty') ?? '').length > 0) {
    return NextResponse.json({ ok: true })
  }

  const parsed = estimateSchema.safeParse({
    name: String(form.get('name') ?? ''),
    phone: String(form.get('phone') ?? ''),
    email: String(form.get('email') ?? '').trim(),
    address: String(form.get('address') ?? ''),
    services: form.getAll('services').map(String),
    details: String(form.get('details') ?? ''),
  })
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please fix the highlighted fields.', fieldErrors: fieldErrors(parsed.error) },
      { status: 422 },
    )
  }

  // Real people see a message and can still get through; only the hidden field above fails silently.
  if (filledTooFast(form.get('elapsed')) || looksLikeSpam(parsed.data.name, parsed.data.details)) {
    return NextResponse.json(
      { error: `We couldn't accept this request. Remove any links and try again, or call ${site.phoneDisplay}.` },
      { status: 422 },
    )
  }

  const files = form.getAll('photos').filter((v): v is File => v instanceof File && v.size > 0)
  const totalBytes = files.reduce((sum, f) => sum + f.size, 0)
  if (
    files.length > PHOTO_LIMITS.maxFiles ||
    totalBytes > PHOTO_LIMITS.maxBytesTotal ||
    files.some((f) => f.size > PHOTO_LIMITS.maxBytesEach || !ALLOWED_TYPES.has(f.type))
  ) {
    return NextResponse.json(
      { error: 'Photos must be JPG, PNG or WebP and within the size limit.', fieldErrors: { photos: 'Please check your photos.' } },
      { status: 422 },
    )
  }

  const photos: EstimatePhoto[] = await Promise.all(
    files.map(async (f, i) => ({
      filename: `yard-photo-${i + 1}.${f.type.split('/')[1] === 'jpeg' ? 'jpg' : f.type.split('/')[1]}`,
      contentType: f.type,
      content: Buffer.from(await f.arrayBuffer()),
    })),
  )

  try {
    await sendEstimateEmail(parsed.data, photos)
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[estimate] send failed', error)
    const message =
      error instanceof EmailNotConfiguredError
        ? `Online requests aren't available right now. Please call ${site.phoneDisplay}.`
        : `We couldn't send your request. Please try again or call ${site.phoneDisplay}.`
    return NextResponse.json({ error: message }, { status: 503 })
  }
}
