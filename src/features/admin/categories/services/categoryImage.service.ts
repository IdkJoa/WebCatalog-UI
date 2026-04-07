import { httpClient } from '@/shared/http/client'

type UploadCategoryImageResponse = {
  url?: string
  image_url?: string
}

const CATEGORY_IMAGE_UPLOAD_ENDPOINT = '/category/upload/category'

export async function uploadCategoryImage(file: File): Promise<string> {
  try {
    const formData = new FormData()
    formData.append('file', file)

    const { data } = await httpClient.post<UploadCategoryImageResponse>(
      CATEGORY_IMAGE_UPLOAD_ENDPOINT,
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
    console.error('Category image upload failed:', error)
    throw new Error('No se pudo subir la imagen de la categoria.')
  }
}
