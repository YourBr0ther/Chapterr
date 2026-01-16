import { NextRequest, NextResponse } from 'next/server'
import { prowlarr } from '@/lib/prowlarr'
import { getSession } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only admins can grab releases
    if (session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { guid, indexerId } = body

    if (!guid || !indexerId) {
      return NextResponse.json(
        { error: 'guid and indexerId are required' },
        { status: 400 }
      )
    }

    const result = await prowlarr.grabRelease(guid, indexerId)

    if (!result.success) {
      return NextResponse.json(
        { error: result.message },
        { status: 400 }
      )
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('Prowlarr grab error:', error)
    return NextResponse.json(
      { error: 'Failed to grab release' },
      { status: 500 }
    )
  }
}
