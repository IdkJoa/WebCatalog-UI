import { httpClient } from '@/shared/http/client'

type UploadProductImageResponse = {
  url?: string
  image_url?: string
}

const PRODUCT_IMAGE_UPLOAD_ENDPOINT = '/api/uploads/products_image'
const PRODUCT_IMAGE_FOLDER = 'image/products'

export async function uploadProductImage(file: File): Promise<string> {
  try {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('folder', PRODUCT_IMAGE_FOLDER)

    const { data } = await httpClient.post<UploadProductImageResponse>(
      PRODUCT_IMAGE_UPLOAD_ENDPOINT,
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
    console.error('Product image upload failed:', error)
    throw new Error(
      'No se pudo subir la imagen al directorio image/products. Verifica el endpoint de upload.',
    )
  }
}
