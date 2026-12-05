import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getPayload } from 'payload'
import { sql } from '@payloadcms/db-postgres'
import config from '@payload-config'

const VISIT_COOKIE = 'mm_visit'
const VISIT_COOKIE_MAX_AGE = 60 * 60 * 12 // one counted visit per browser every 12h

export async function GET() {
  try {
    const payload = await getPayload({ config })

    // Get current stats
    const stats = await payload.findGlobal({
      slug: 'site-stats',
    })

    return NextResponse.json({
      totalVisits: stats.totalVisits || 0,
    })
  } catch (error) {
    console.error('Error fetching visitor count:', error)
    return NextResponse.json({ totalVisits: 0 }, { status: 200 })
  }
}

export async function POST() {
  try {
    const payload = await getPayload({ config })

    // Server-side guard: a browser that was already counted recently only reads the total.
    // (Cosmetic counter: a client discarding cookies can still add visits, but no longer by reloading.)
    const cookieStore = await cookies()
    if (cookieStore.get(VISIT_COOKIE)) {
      const stats = await payload.findGlobal({ slug: 'site-stats' })
      return NextResponse.json({ totalVisits: stats.totalVisits || 0 })
    }

    // Atomic increment in a single SQL statement: concurrent visits are never lost
    // (a read-then-write through the Local API would drop simultaneous increments).
    const result = await payload.db.drizzle.execute(sql`
      UPDATE site_stats
      SET total_visits = COALESCE(total_visits, 0) + 1,
          last_visit = NOW(),
          updated_at = NOW()
      WHERE id = (SELECT MIN(id) FROM site_stats)
      RETURNING total_visits
    `)
    const row = result.rows[0] as { total_visits?: number | string } | undefined

    let totalVisits: number
    if (row) {
      totalVisits = Number(row.total_visits)
    } else {
      // The global row doesn't exist yet: create it through Payload
      const created = await payload.updateGlobal({
        slug: 'site-stats',
        data: { totalVisits: 1, lastVisit: new Date().toISOString() },
      })
      totalVisits = created.totalVisits
    }

    const response = NextResponse.json({ totalVisits })
    response.cookies.set(VISIT_COOKIE, '1', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: VISIT_COOKIE_MAX_AGE,
      path: '/api/visitor-count',
    })
    return response
  } catch (error) {
    console.error('Error incrementing visitor count:', error)
    return NextResponse.json(
      { error: 'Failed to increment visitor count' },
      { status: 500 }
    )
  }
}
