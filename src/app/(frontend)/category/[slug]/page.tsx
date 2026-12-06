import CategoryPage from '@/components/CategoryPage'
import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Metadata } from 'next'
import { asMedia, socialImage } from '@/lib/seo'
import { categoryDescription } from '@/lib/text'

// Revalidate every 60 seconds - ISR for dynamic content
export const revalidate = 60

interface CategoryPageRouteProps {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: CategoryPageRouteProps): Promise<Metadata> {
  const { slug } = await params
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    locale: 'fr',
    limit: 1,
    depth: 1,
  })
  const category = docs[0]
  if (!category) return { title: 'Page introuvable', robots: { index: false } }

  const title = category.name
  const description =
    categoryDescription(category.description) || `Tous les articles de la catégorie « ${category.name} » sur Movie Monsters.`
  const image = socialImage(asMedia(category.featuredImage))
  const path = `/category/${slug}`

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { url: path, title, description, images: image ? [image] : undefined },
  }
}

export default async function FrontendCategoryPage({ params }: CategoryPageRouteProps) {
  const { slug } = await params
  return <CategoryPage slug={slug} />
}

export async function generateStaticParams() {
  const payload = await getPayload({ config })

  const { docs: categories } = await payload.find({
    collection: 'categories',
    limit: 100,
  })

  return categories.map((category) => ({
    slug: category.slug,
  }))
}
