import { z } from 'zod'

function isInternalCtaUrl(value: string) {
  if (!value) {
    return false
  }

  if (value.startsWith('/') && !value.startsWith('//')) {
    return true
  }

  if (!/^https?:\/\//i.test(value)) {
    return false
  }

  if (typeof window === 'undefined') {
    return false
  }

  try {
    return new URL(value).origin === window.location.origin
  } catch {
    return false
  }
}

export const bannerSchema = z.object({
  title: z.string().trim().min(3, 'Banner title must have at least 3 characters.'),
  subtitle: z
    .string()
    .trim()
    .min(12, 'Subtitle must have at least 12 characters.'),
  ctaText: z.string().trim().min(2, 'CTA text is required.'),
  ctaUrl: z
    .string()
    .trim()
    .min(1, 'CTA link is required.')
    .refine(isInternalCtaUrl, 'CTA link must be an internal site path or same-origin URL.'),
  imageDataUrl: z.string().min(1, 'A banner image is required.'),
  imageName: z.string(),
  imageType: z.string(),
  imageSize: z.number().nonnegative(),
})

export type BannerSchemaInput = z.infer<typeof bannerSchema>
