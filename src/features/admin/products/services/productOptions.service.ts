import type { ProductOption } from '@/features/admin/products/models/product.model'

const categories: ProductOption[] = [
  {
    id: 'c1a75e8f-8c13-4fd4-9211-b688735f0fa1',
    label: 'Workstation Laptops',
    description: 'Equipos de alto rendimiento para entorno profesional.',
  },
  {
    id: 'bdabf29b-f3e2-4e26-9fb9-3f6c97638f90',
    label: 'Gaming Desktops',
    description: 'PCs enfocadas en rendimiento extremo y refrigeracion.',
  },
  {
    id: 'f3ca8554-5505-4f22-8c40-d63468d1b469',
    label: 'Creative Displays',
    description: 'Pantallas y accesorios para equipos de edicion.',
  },
]

const brands: ProductOption[] = [
  {
    id: '91e7e445-4284-479e-b7f8-f0b56ced8c9d',
    label: 'Midnight Core',
    description: 'Linea premium para hardware editorial.',
  },
  {
    id: 'f7c11511-dd51-485f-bdca-44bb4c6b7f6f',
    label: 'NovaForge',
    description: 'Marca con enfoque en rendimiento y diseno.',
  },
  {
    id: 'fcd9f4f8-6546-4ea6-8f3f-0d73791df95f',
    label: 'Atlas Circuit',
    description: 'Catalogo robusto para infraestructura y oficina.',
  },
]

const conditions: ProductOption[] = [
  {
    id: '7a5b4df7-b760-4ec4-99cd-7cb2ef53dd67',
    label: 'New Factory',
    description: 'Producto nuevo, sellado y con empaque original.',
  },
  {
    id: '72d2510f-7cf5-4cf1-b935-f86a17af9114',
    label: 'Refurbished',
    description: 'Equipo reacondicionado con pruebas de calidad.',
  },
  {
    id: '3ec82ba2-c723-45e8-b4a2-3f14e1927444',
    label: 'Open Box',
    description: 'Producto abierto con uso minimo o demostracion.',
  },
]

const warranties: ProductOption[] = [
  {
    id: 'e894acda-62b5-45bf-a463-63ed49e0b9b0',
    label: '2 Year Manufacturer',
    description: 'Cobertura oficial directa del fabricante.',
  },
  {
    id: '46884968-9ab0-4e79-bc75-9903cfc2cd1d',
    label: '1 Year Extended',
    description: 'Garantia extendida con soporte tecnico prioritario.',
  },
  {
    id: '875e564d-3618-42d7-a902-357bca2777f7',
    label: 'No Warranty',
    description: 'Sin cobertura posterior a la compra.',
  },
]

export function getProductOptions() {
  return {
    categories,
    brands,
    conditions,
    warranties,
  }
}
