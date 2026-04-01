export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000',
  openApiSchemaUrl:
    import.meta.env.VITE_OPENAPI_SCHEMA_URL ?? 'http://localhost:8000/openapi.json',
  bannersEndpoint: import.meta.env.VITE_BANNERS_ENDPOINT ?? '/banners',
  bannerSubtitleField: import.meta.env.VITE_BANNER_SUBTITLE_FIELD ?? 'subtitle',
  bannerCtaTextField: import.meta.env.VITE_BANNER_CTA_TEXT_FIELD ?? 'cta_text',
  bannerCtaUrlField: import.meta.env.VITE_BANNER_CTA_URL_FIELD ?? 'cta_url',
  bannerImageField: import.meta.env.VITE_BANNER_IMAGE_FIELD ?? 'image',
}
