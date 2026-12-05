import { getPayload } from 'payload'
import config from '@/payload.config'
import { NextResponse } from 'next/server'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const SUCCESS = { success: true, message: 'Subscribed successfully' }

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)

    // Honeypot: a hidden field real users never fill. Bots do — pretend it worked.
    if (body?.website) {
      return NextResponse.json(SUCCESS)
    }

    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''

    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: 'Adresse email invalide' },
        { status: 400 }
      )
    }

    const payload = await getPayload({ config })

    // Check if email already exists
    const existing = await payload.find({
      collection: 'newsletter',
      where: {
        email: { equals: email },
      },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      const subscriber = existing.docs[0]

      if (subscriber.status === 'unsubscribed') {
        // Resubscribe
        await payload.update({
          collection: 'newsletter',
          id: subscriber.id,
          data: { status: 'subscribed' },
        })
      }

      // Same answer whether or not the address was already registered,
      // so the form can't be used to find out who is subscribed.
      return NextResponse.json(SUCCESS)
    }

    // Create new subscription
    await payload.create({
      collection: 'newsletter',
      data: {
        email,
        locale: 'fr',
        status: 'subscribed',
      },
    })

    return NextResponse.json(SUCCESS)
  } catch (error) {
    console.error('Newsletter subscription error:', error)
    return NextResponse.json(
      { error: 'Subscription failed' },
      { status: 500 }
    )
  }
}
