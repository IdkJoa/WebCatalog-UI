import { z } from 'zod'

export const bannerSchema = z.object({
  title: z.string().trim().min(3, 'Banner title must have at least 3 characters.'),
  subtitle: z
    .string()
    .trim()
    .min(12, 'Subtitle must have at least 12 characters.'),
  ctaText: z.string().trim().min(2, 'CTA text is required.'),
  ctaUrl: z.url('Enter a valid CTA URL.'),
  imageDataUrl: z.string().min(1, 'A banner image is required.'),
  imageName: z.string(),
  imageType: z.string(),
  imageSize: z.number().nonnegative(),
})

export type BannerSchemaInput = z.infer<typeof bannerSchema>
