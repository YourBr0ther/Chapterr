import { NextRequest, NextResponse } from 'next/server'
import { prowlarr } from '@/lib/prowlarr'
import { getSession } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')
    const type = searchParams.get('type') as 'ebook' | 'audiobook' | 'both' || 'both'

    if (!query) {
      return NextResponse.json(
        { error: 'Search query is required' },
        { status: 400 }
      )
    }

    const results = await prowlarr.search(query, type)

    // Format results
    const formattedResults = results.map((result) => ({
      guid: result.guid,
      title: result.title,
      indexer: result.indexer,
      indexerId: result.indexerId,
      size: result.size,
      sizeFormatted: prowlarr.formatSize(result.size),
      seeders: result.seeders,
      leechers: result.leechers,
      publishDate: result.publishDate,
      downloadUrl: result.downloadUrl,
      infoUrl: result.infoUrl,
      categories: result.categories,
    }))

    return NextResponse.json({ results: formattedResults })
  } catch (error) {
    console.error('Prowlarr search error:', error)
    if (error instanceof Error && error.message === 'Prowlarr is not configured') {
      return NextResponse.json(
        { error: 'Prowlarr is not configured' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to search Prowlarr' },
      { status: 500 }
    )
  }
}
