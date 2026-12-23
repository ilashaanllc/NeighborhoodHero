import { z } from 'zod'
import { estimateOptions } from './site'

const serviceIds = estimateOptions.map((s) => s.id) as [string, ...string[]]

export const PHOTO_LIMITS = {
  maxFiles: 5,
  maxBytesEach: 1.5 * 1024 * 1024,
  maxBytesTotal: 4 * 1024 * 1024,
  maxDimension: 1600,
} as const

export const estimateSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(80, 'Name is too long.'),
  phone: z
    .string()
    .trim()
    .refine((v) => {
      const digits = v.replace(/\D/g, '')
      return digits.length === 10 || (digits.length === 11 && digits.startsWith('1'))
    }, 'Enter a 10-digit phone number.'),
  email: z.union([z.literal(''), z.email('Enter a valid email or leave it blank.').max(120)]),
  address: z.string().trim().min(5, 'Please enter the service address.').max(160, 'Address is too long.'),
  services: z.array(z.enum(serviceIds)).min(1, 'Pick at least one service.').max(serviceIds.length),
  details: z.string().trim().max(1500, 'Please keep details under 1500 characters.'),
})

export type EstimateInput = z.infer<typeof estimateSchema>
export type EstimateField = keyof EstimateInput | 'photos'
export type EstimateErrors = Partial<Record<EstimateField, string>>

export function fieldErrors(error: z.ZodError): EstimateErrors {
  const out: EstimateErrors = {}
  for (const issue of error.issues) {
    const key = issue.path[0] as EstimateField
    if (key && !out[key]) out[key] = issue.message
  }
  return out
}
