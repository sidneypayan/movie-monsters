import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const draft = await draftMode()
  draft.disable()

  // Only same-site paths: "/foo" is fine, "//evil.com" or "https://evil.com" are not (open redirect)
  const requested = request.nextUrl.searchParams.get('redirect') || '/'
  const isSafePath = /^\/(?![/\\])/.test(requested)
  const redirectPath = isSafePath ? requested : '/'
  redirect(redirectPath)
}
