import type { Category, CategoryInsight } from '@/features/admin/categories/models/category.model'

const insightMap: Record<string, CategoryInsight> = {
  laptops: {
    productCount: 142,
    visibility: 'Public',
    trafficLabel: '2.4k',
    inquiriesLabel: '17',
  },
  audio: {
    productCount: 89,
    visibility: 'Public',
    trafficLabel: '1.1k',
    inquiriesLabel: '8',
  },
  gaming: {
    productCount: 215,
    visibility: 'Public',
    trafficLabel: '3.2k',
    inquiriesLabel: '13',
  },
  storage: {
    productCount: 0,
    visibility: 'Hidden',
    trafficLabel: '0.3k',
    inquiriesLabel: '2',
  },
}

export function getCategoryInsight(category: Category, index: number): CategoryInsight {
  const fallback: CategoryInsight = {
    productCount: 24 + index * 11,
    visibility: category.is_active ? 'Public' : 'Hidden',
    trafficLabel: `${1.1 + index * 0.4}k`,
    inquiriesLabel: String(6 + index * 3),
  }

  return insightMap[category.slug] ?? fallback
}

export function getMockCategories(): Category[] {
  return [
    {
      name: 'Laptops',
      slug: 'laptops',
      description: 'MacBooks, Ultrabooks, and Gaming Rigs',
      image_url:
        'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=300&q=80',
      sort_order: 1,
      is_active: true,
      meta_title: 'Laptops category',
      meta_description: 'Portable performance devices for creators and teams.',
      meta_keywords: 'laptops, ultrabooks, gaming',
    },
    {
      name: 'Audio',
      slug: 'audio',
      description: 'High-fidelity headphones and speakers',
      image_url:
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=300&q=80',
      sort_order: 2,
      is_active: true,
      meta_title: 'Audio category',
      meta_description: 'Premium sound systems and wearables.',
      meta_keywords: 'audio, speakers, headphones',
    },
    {
      name: 'Gaming',
      slug: 'gaming',
      description: 'Consoles, Peripherals, and Accessories',
      image_url:
        'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=300&q=80',
      sort_order: 3,
      is_active: true,
      meta_title: 'Gaming category',
      meta_description: 'Gaming equipment for immersive setups.',
      meta_keywords: 'gaming, peripherals, consoles',
    },
    {
      name: 'Storage',
      slug: 'storage',
      description: 'SSD, HDD, and Cloud Solutions',
      image_url:
        'https://images.unsplash.com/photo-1580894908361-967195033215?auto=format&fit=crop&w=300&q=80',
      sort_order: 4,
      is_active: false,
      meta_title: 'Storage category',
      meta_description: 'Storage systems and backup solutions.',
      meta_keywords: 'storage, ssd, hdd, cloud',
    },
  ]
}
