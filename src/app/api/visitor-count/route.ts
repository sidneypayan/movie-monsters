import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import { sql } from '@payloadcms/db-postgres'
import config from '@payload-config'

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

    // Atomic increment in a single SQL statement: concurrent visits are never lost
    // (a read-then-write through the Local API would drop simultaneous increments).
    const result = await payload.db.drizzle.execute(sql`
      UPDATE site_stats
      SET total_visits = COALESCE(total_visits, 0) + 1,
          last_visit = NOW(),
          updated_at = NOW()
      RETURNING total_visits
    `)
    const row = result.rows[0] as { total_visits?: number | string } | undefined

    if (row) {
      return NextResponse.json({ totalVisits: Number(row.total_visits) })
    }

    // The global row doesn't exist yet: create it through Payload
    const created = await payload.updateGlobal({
      slug: 'site-stats',
      data: { totalVisits: 1, lastVisit: new Date().toISOString() },
    })
    return NextResponse.json({ totalVisits: created.totalVisits })
  } catch (error) {
    console.error('Error incrementing visitor count:', error)
    return NextResponse.json(
      { error: 'Failed to increment visitor count' },
      { status: 500 }
    )
  }
}
