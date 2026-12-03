import type { Category, CategoryInput } from '@/features/catalog/types'

const initialCategories: Category[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'أدوات كهربائية',
    slug: 'power-tools',
    description: 'الأدوات الكهربائية ومعداتها',
    isActive: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    name: 'معدات البناء',
    slug: 'construction-equipment',
    description: 'المعدات المستخدمة في أعمال البناء',
    isActive: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    name: 'أدوات الحدائق',
    slug: 'garden-tools',
    description: 'أدوات العناية بالحدائق والمساحات الخارجية',
    isActive: false,
  },
]

let categories = initialCategories.map((category) => ({ ...category }))

export const mockCategoriesApi = {
  async list(): Promise<Category[]> {
    return categories.map((category) => ({ ...category }))
  },

  async create(input: CategoryInput): Promise<Category> {
    const category: Category = {
      id: crypto.randomUUID(),
      name: input.name,
      slug: input.slug,
      description: input.description ?? null,
      isActive: input.isActive ?? true,
    }

    categories = [...categories, category]
    return { ...category }
  },

  async update(categoryId: string, input: CategoryInput): Promise<Category> {
    const existingCategory = categories.find(
      (category) => category.id === categoryId,
    )

    if (!existingCategory) {
      throw new Error(`Mock category not found: ${categoryId}`)
    }

    const updatedCategory: Category = {
      ...existingCategory,
      ...input,
      description: input.description ?? existingCategory.description,
      isActive: input.isActive ?? existingCategory.isActive,
    }

    categories = categories.map((category) =>
      category.id === categoryId ? updatedCategory : category,
    )

    return { ...updatedCategory }
  },
}
