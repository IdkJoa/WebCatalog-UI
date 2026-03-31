export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000',
  openApiSchemaUrl:
    import.meta.env.VITE_OPENAPI_SCHEMA_URL ?? 'http://localhost:8000/openapi.json',
}
