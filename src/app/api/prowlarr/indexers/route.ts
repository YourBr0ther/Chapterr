import { NextResponse } from 'next/server'
import { prowlarr } from '@/lib/prowlarr'
import { getSession } from '@/lib/auth'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const indexers = await prowlarr.getIndexers()
    return NextResponse.json({ indexers })
  } catch (error) {
    console.error('Get indexers error:', error)
    return NextResponse.json(
      { error: 'Failed to get indexers' },
      { status: 500 }
    )
  }
}
