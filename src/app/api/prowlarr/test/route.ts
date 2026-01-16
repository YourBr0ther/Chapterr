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

    const result = await prowlarr.testConnection()
    return NextResponse.json(result)
  } catch (error) {
    console.error('Prowlarr test error:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to test connection' },
      { status: 500 }
    )
  }
}
