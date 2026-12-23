'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, ImagePlus, Loader2, Phone, X } from 'lucide-react'
import { PHOTO_LIMITS, estimateSchema, fieldErrors, type EstimateErrors } from '@/lib/estimate-schema'
import { estimateOptions, site, type ServiceId } from '@/lib/site'
import { cn } from '@/lib/utils'

type Photo = { id: string; file: File; preview: string }
type Status = { state: 'idle' | 'submitting' | 'success' } | { state: 'error'; message: string }

async function compressImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, PHOTO_LIMITS.maxDimension / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8))
  if (!blob) throw new Error('Could not process image')
  const name = file.name.replace(/\.[^.]+$/, '') || 'photo'
  return new File([blob], `${name}.jpg`, { type: 'image/jpeg' })
}

const inputClass =
  'w-full min-h-12 rounded-xl border border-input bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/40 aria-[invalid=true]:border-destructive'

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="text-sm font-medium text-destructive">
      {message}
    </p>
  )
}

export function EstimateForm({ defaultService }: { defaultService?: ServiceId }) {
  const openedAt = useRef(0)
  const formRef = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<EstimateErrors>({})
  const [attempted, setAttempted] = useState(false)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [processing, setProcessing] = useState(false)
  const [status, setStatus] = useState<Status>({ state: 'idle' })
  // Phones show the form in two short steps; from md up both are visible at once.
  const [step, setStep] = useState<1 | 2>(1)
  const nextRef = useRef<HTMLButtonElement>(null)
  const photosRef = useRef(photos)
  photosRef.current = photos

  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.preview)), [])

  useEffect(() => {
    openedAt.current = performance.now()
  }, [])

  function focusFirstError() {
    requestAnimationFrame(() => {
      const invalid = Array.from(formRef.current?.querySelectorAll<HTMLElement>('[aria-invalid="true"]') ?? []).find(
        (el) => el.offsetParent !== null,
      )
      const target = invalid instanceof HTMLFieldSetElement ? invalid.querySelector<HTMLElement>('input') : invalid
      target?.focus()
    })
  }

  function showErrors(next: EstimateErrors) {
    setStep(next.services || next.details || next.photos ? 1 : 2)
    focusFirstError()
  }

  function goToContact() {
    const form = formRef.current
    if (!form) return
    const result = estimateSchema.safeParse(readFields(form))
    const all = result.success ? {} : fieldErrors(result.error)
    if (all.services || all.details) {
      setErrors((prev) => ({ ...prev, services: all.services, details: all.details }))
      focusFirstError()
      return
    }
    setErrors((prev) => ({ ...prev, services: undefined, details: undefined }))
    setStep(2)
    requestAnimationFrame(() => {
      form.scrollIntoView({ block: 'start' })
      form.querySelector<HTMLElement>('#name')?.focus({ preventScroll: true })
    })
  }

  function readFields(form: HTMLFormElement) {
    const data = new FormData(form)
    return {
      name: String(data.get('name') ?? ''),
      phone: String(data.get('phone') ?? ''),
      email: String(data.get('email') ?? '').trim(),
      address: String(data.get('address') ?? ''),
      services: data.getAll('services').map(String),
      details: String(data.get('details') ?? ''),
    }
  }

  function validate(form: HTMLFormElement) {
    const result = estimateSchema.safeParse(readFields(form))
    const next = result.success ? {} : fieldErrors(result.error)
    setErrors((prev) => ({ ...next, photos: prev.photos }))
    return result
  }

  async function addPhotos(fileList: FileList | null) {
    if (!fileList?.length) return
    const incoming = Array.from(fileList)
    const room = PHOTO_LIMITS.maxFiles - photos.length
    if (room <= 0) {
      setErrors((e) => ({ ...e, photos: `You can attach up to ${PHOTO_LIMITS.maxFiles} photos.` }))
      return
    }
    const accepted = incoming.filter((f) => f.type.startsWith('image/')).slice(0, room)
    let photoError: string | undefined
    if (accepted.length < incoming.length) {
      photoError =
        incoming.length > room
          ? `Only ${PHOTO_LIMITS.maxFiles} photos allowed — extras were skipped.`
          : 'Only image files can be attached.'
    }
    setProcessing(true)
    const added: Photo[] = []
    for (const file of accepted) {
      try {
        const compressed = await compressImage(file)
        if (compressed.size > PHOTO_LIMITS.maxBytesEach) {
          photoError = `${file.name} is too large even after resizing.`
          continue
        }
        added.push({ id: crypto.randomUUID(), file: compressed, preview: URL.createObjectURL(compressed) })
      } catch {
        photoError = `${file.name} couldn't be read. Try a JPG or PNG.`
      }
    }
    setProcessing(false)
    const next = [...photos, ...added]
    const total = next.reduce((sum, p) => sum + p.file.size, 0)
    if (total > PHOTO_LIMITS.maxBytesTotal) {
      added.forEach((p) => URL.revokeObjectURL(p.preview))
      setErrors((e) => ({ ...e, photos: 'Those photos are too large together. Try fewer photos.' }))
      return
    }
    setPhotos(next)
    setErrors((e) => ({ ...e, photos: photoError }))
  }

  function removePhoto(id: string) {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id)
      if (target) URL.revokeObjectURL(target.preview)
      return prev.filter((p) => p.id !== id)
    })
    setErrors((e) => ({ ...e, photos: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    // Enter pressed on the first step of the phone layout.
    if (step === 1 && nextRef.current?.offsetParent) {
      goToContact()
      return
    }
    setAttempted(true)
    const result = validate(form)
    if (!result.success) {
      showErrors(fieldErrors(result.error))
      return
    }

    setStatus({ state: 'submitting' })
    const body = new FormData()
    const fields = result.data
    body.set('name', fields.name)
    body.set('phone', fields.phone)
    body.set('email', fields.email)
    body.set('address', fields.address)
    body.set('details', fields.details)
    fields.services.forEach((s) => body.append('services', s))
    body.set('nh_leave_empty', String(new FormData(form).get('nh_leave_empty') ?? ''))
    body.set('elapsed', String(Math.round(performance.now() - openedAt.current)))
    photos.forEach((p) => body.append('photos', p.file))

    try {
      const res = await fetch('/api/estimate', { method: 'POST', body })
      const json = (await res.json().catch(() => ({}))) as { error?: string; fieldErrors?: EstimateErrors }
      if (!res.ok) {
        if (json.fieldErrors) {
          setErrors(json.fieldErrors)
          showErrors(json.fieldErrors)
        }
        setStatus({ state: 'error', message: json.error ?? 'Something went wrong. Please call us instead.' })
        return
      }
      photos.forEach((p) => URL.revokeObjectURL(p.preview))
      setPhotos([])
      form.reset()
      setAttempted(false)
      setStep(1)
      setStatus({ state: 'success' })
    } catch {
      setStatus({ state: 'error', message: 'Network error. Please try again or call us.' })
    }
  }

  if (status.state === 'success') {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-3xl bg-card p-8 shadow-sm md:p-10">
        <CheckCircle2 className="size-12 text-primary" aria-hidden="true" />
        <h3 className="font-heading text-3xl font-extrabold tracking-tight text-primary">Request received</h3>
        <p className="leading-relaxed text-muted-foreground">
          Thanks! We&apos;ll review your yard details and reach out with your free estimate. Need us sooner? Call{' '}
          <a href={site.phoneHref} className="font-bold text-primary underline underline-offset-4">
            {site.phoneDisplay}
          </a>
          .
        </p>
        <button
          type="button"
          onClick={() => setStatus({ state: 'idle' })}
          className="min-h-11 rounded-full border-2 border-primary px-5 font-bold text-primary hover:bg-primary hover:text-primary-foreground"
        >
          Send another request
        </button>
      </div>
    )
  }

  const submitting = status.state === 'submitting'
  const err = (field: keyof EstimateErrors) => (errors[field] ? { 'aria-invalid': true, 'aria-describedby': `${field}-error` } : {})

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      onChange={(e) => attempted && validate(e.currentTarget)}
      className="relative flex scroll-mt-20 flex-col gap-6 rounded-3xl bg-card p-6 md:p-10"
      aria-describedby="estimate-required-note"
    >
      <p id="estimate-required-note" className="text-sm text-muted-foreground">
        Fields marked <span aria-hidden="true">*</span>
        <span className="sr-only">with an asterisk</span> are required.
      </p>

      <div className={cn('flex-col gap-6 md:flex', step === 1 ? 'flex' : 'hidden')}>
        <fieldset className="flex flex-col gap-3" {...err('services')}>
          <legend className="mb-3 font-semibold">
            What do you need? <span aria-hidden="true">*</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {estimateOptions.map((s) => (
              <label key={s.id} className="cursor-pointer">
                <input type="checkbox" name="services" value={s.id} defaultChecked={s.id === defaultService} className="peer sr-only" />
                <span className="flex min-h-11 items-center rounded-full border-2 border-input bg-card px-4 font-semibold text-foreground transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2">
                  {s.name}
                </span>
              </label>
            ))}
          </div>
          <FieldError id="services-error" message={errors.services} />
        </fieldset>

        <div className="flex flex-col gap-3">
          <span className="font-semibold" id="photos-label">
            Photos <span className="font-normal text-muted-foreground">(optional, up to {PHOTO_LIMITS.maxFiles})</span>
          </span>
          <div className="flex flex-wrap gap-3">
            {photos.map((p) => (
              <div key={p.id} className="relative size-24 overflow-hidden rounded-xl border border-border">
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                <img src={p.preview} alt={`Attached photo ${p.file.name}`} className="size-full object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(p.id)}
                  className="absolute right-1 top-1 flex size-8 items-center justify-center rounded-full bg-foreground/80 text-background"
                  aria-label={`Remove ${p.file.name}`}
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            ))}
            {photos.length < PHOTO_LIMITS.maxFiles && (
              <label
                className={cn(
                  'flex size-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-input text-sm font-semibold text-primary transition-colors hover:border-primary focus-within:ring-2 focus-within:ring-ring',
                  processing && 'pointer-events-none opacity-60',
                )}
              >
                {processing ? (
                  <Loader2 className="size-6 animate-spin" aria-hidden="true" />
                ) : (
                  <ImagePlus className="size-6" aria-hidden="true" />
                )}
                {processing ? 'Adding…' : 'Add photo'}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  aria-labelledby="photos-label"
                  aria-describedby={errors.photos ? 'photos-error' : undefined}
                  onChange={(e) => {
                    void addPhotos(e.target.files)
                    e.target.value = ''
                  }}
                />
              </label>
            )}
          </div>
          <FieldError id="photos-error" message={errors.photos} />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="details" className="font-semibold">
            Anything we should know?
          </label>
          <textarea
            id="details"
            name="details"
            rows={4}
            placeholder="Yard size, problem areas, gate codes, best time to reach you…"
            className={cn(inputClass, 'resize-y leading-relaxed')}
            {...err('details')}
          />
          <FieldError id="details-error" message={errors.details} />
        </div>

        <button
          ref={nextRef}
          type="button"
          onClick={goToContact}
          disabled={processing}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-8 font-bold text-primary-foreground disabled:opacity-60 md:hidden"
        >
          Next: contact details
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className={cn('flex-col gap-5 md:flex', step === 2 ? 'flex' : 'hidden')}>
        <button
          type="button"
          onClick={() => setStep(1)}
          className="inline-flex min-h-11 items-center gap-2 self-start font-bold text-primary md:hidden"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to the job
        </button>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="name" className="font-semibold">
              Name <span aria-hidden="true">*</span>
            </label>
            <input id="name" name="name" autoComplete="name" required className={inputClass} {...err('name')} />
            <FieldError id="name-error" message={errors.name} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="phone" className="font-semibold">
              Phone <span aria-hidden="true">*</span>
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="(555) 555-5555"
              required
              className={inputClass}
              {...err('phone')}
            />
            <FieldError id="phone-error" message={errors.phone} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="font-semibold">
              Email <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input id="email" name="email" type="email" autoComplete="email" className={inputClass} {...err('email')} />
            <FieldError id="email-error" message={errors.email} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="address" className="font-semibold">
              Service address <span aria-hidden="true">*</span>
            </label>
            <input
              id="address"
              name="address"
              autoComplete="street-address"
              required
              className={inputClass}
              {...err('address')}
            />
            <FieldError id="address-error" message={errors.address} />
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="nh_leave_empty">Leave this empty</label>
        <input id="nh_leave_empty" name="nh_leave_empty" tabIndex={-1} autoComplete="off" />
      </div>

      {status.state === 'error' && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 font-medium text-destructive">
          {status.message}
        </p>
      )}

      <div className={cn('flex-col gap-3 sm:flex-row sm:items-center md:flex', step === 2 ? 'flex' : 'hidden')}>
        <button
          type="submit"
          disabled={submitting || processing}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-8 text-base font-bold text-accent-foreground transition-transform hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-60"
        >
          {submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {submitting ? 'Sending…' : 'Request my free estimate'}
        </button>
        <a
          href={site.phoneHref}
          className="inline-flex min-h-12 items-center justify-center gap-2 font-bold text-primary underline-offset-4 hover:underline"
        >
          <Phone className="size-4" aria-hidden="true" />
          Or call {site.phoneDisplay}
        </a>
      </div>
      <p className={cn('text-sm text-muted-foreground md:block', step === 2 ? 'block' : 'hidden')}>
        We use your details to prepare your estimate. See our{' '}
        <Link href="/privacy" className="font-semibold text-primary underline underline-offset-4">
          privacy page
        </Link>
        .
      </p>
    </form>
  )
}
