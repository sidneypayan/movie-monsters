'use client'

import { RefreshRouteOnSave as PayloadLivePreview } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

/**
 * Server-side Live Preview: when the document is saved in the admin's Live Preview panel,
 * Payload posts a message to this iframe and we re-render the page with fresh data.
 * The admin and the site share the same origin.
 */
export default function RefreshRouteOnSave() {
  const router = useRouter()
  const [serverURL, setServerURL] = useState<string | null>(null)

  useEffect(() => {
    setServerURL(window.location.origin)
  }, [])

  if (!serverURL) return null
  return <PayloadLivePreview refresh={() => router.refresh()} serverURL={serverURL} />
}
