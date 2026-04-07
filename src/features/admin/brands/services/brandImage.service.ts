import { httpClient } from '@/shared/http/client'

type UploadBrandImageResponse = {
  url?: string
  image_url?: string
}

const BRAND_IMAGE_UPLOAD_ENDPOINT = '/api/uploads/brands'
const BRAND_IMAGE_FOLDER = 'image/brands'

export async function uploadBrandImage(file: File): Promise<string> {
  try {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('folder', BRAND_IMAGE_FOLDER)

    const { data } = await httpClient.post<UploadBrandImageResponse>(
      BRAND_IMAGE_UPLOAD_ENDPOINT,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    )

    const uploadedUrl = data.url ?? data.image_url

    if (!uploadedUrl) {
      throw new Error('La API no devolvio la URL de la imagen.')
    }

    return uploadedUrl
  } catch (error) {
    console.error('Brand image upload failed:', error)
    throw new Error('No se pudo subir la imagen al directorio image/brands. Verifica el endpoint de upload.')
  }
}
