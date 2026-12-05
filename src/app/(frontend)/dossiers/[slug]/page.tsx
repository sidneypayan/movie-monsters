import DossierPage from '@/components/DossierPage'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { draftMode } from 'next/headers'
import type { Metadata } from 'next'
import { getPublishedPost, postMetadata, postJsonLd, JsonLd } from '@/lib/seo'

// Revalidate every 60 seconds - ISR for dynamic content
export const revalidate = 60

interface DossierPageRouteProps {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: DossierPageRouteProps): Promise<Metadata> {
  const { slug } = await params
  const dossier = await getPublishedPost('dossiers', slug)
  return postMetadata(dossier, `/dossiers/${slug}`)
}

export default async function FrontendDossierPage({ params }: DossierPageRouteProps) {
  const { slug } = await params
  const { isEnabled: isPreview } = await draftMode()
  const dossier = isPreview ? null : await getPublishedPost('dossiers', slug)
  return (
    <>
      {dossier && <JsonLd data={postJsonLd(dossier, `/dossiers/${slug}`)} />}
      <DossierPage slug={slug} isPreview={isPreview} />
    </>
  )
}

export async function generateStaticParams() {
  const payload = await getPayload({ config })

  const { docs: dossiers } = await payload.find({
    collection: 'dossiers',
    where: {
      _status: { equals: 'published' },
    },
    locale: 'fr',
    limit: 1000,
  })

  return dossiers
    .filter((dossier) => dossier.slug)
    .map((dossier) => ({
      slug: dossier.slug,
    }))
}
