export function buildWhatsAppHref(
  contactWhatsappUrl?: string,
  contactWhatsappValue?: string,
  message?: string,
) {
  const normalizedNumber = (contactWhatsappValue ?? '').replace(/\D/g, '')

  let baseUrl = (contactWhatsappUrl ?? '').trim()

  if (!baseUrl && normalizedNumber) {
    baseUrl = `https://wa.me/${normalizedNumber}`
  }

  if (!baseUrl) {
    baseUrl = 'https://wa.me/'
  }

  if (!message?.trim()) {
    return baseUrl
  }

  const separator = baseUrl.includes('?') ? '&' : '?'
  return `${baseUrl}${separator}text=${encodeURIComponent(message.trim())}`
}

export function buildGenericWhatsAppMessage() {
  return 'Hola, me gustaria recibir mas informacion.'
}

export function buildProductWhatsAppMessage(productName: string, productModel?: string) {
  const normalizedModel = productModel?.trim()

  if (normalizedModel) {
    return `Hola, quiero preguntar por el producto ${productName}, modelo ${normalizedModel}.`
  }

  return `Hola, quiero preguntar por el producto ${productName}.`
}
