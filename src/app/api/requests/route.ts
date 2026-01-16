import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { requestSchema } from '@/lib/validations'

// GET - List requests
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const mediaType = searchParams.get('mediaType')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const all = searchParams.get('all') === 'true'

    const where: Record<string, unknown> = {}

    // Non-admins can only see their own requests unless viewing all
    if (!all || session.role !== 'ADMIN') {
      where.userId = session.id
    }

    if (status) {
      where.status = status
    }

    if (mediaType) {
      where.mediaType = mediaType
    }

    const [requests, total] = await Promise.all([
      prisma.request.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatar: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.request.count({ where }),
    ])

    return NextResponse.json({
      requests,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    })
  } catch (error) {
    console.error('List requests error:', error)
    return NextResponse.json(
      { error: 'Failed to list requests' },
      { status: 500 }
    )
  }
}

// POST - Create request
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const result = requestSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      )
    }

    const { bookId, title, author, coverUrl, description, isbn, publishedYear, mediaType } =
      result.data

    // Check if request already exists
    const existingRequest = await prisma.request.findUnique({
      where: {
        userId_bookId_mediaType: {
          userId: session.id,
          bookId,
          mediaType,
        },
      },
    })

    if (existingRequest) {
      return NextResponse.json(
        { error: 'You have already requested this book' },
        { status: 400 }
      )
    }

    // Check user request limit
    const settings = await prisma.settings.findUnique({
      where: { id: 'default' },
    })

    const userRequestCount = await prisma.request.count({
      where: {
        userId: session.id,
        status: { in: ['PENDING', 'APPROVED', 'DOWNLOADING'] },
      },
    })

    if (userRequestCount >= (settings?.maxRequestsPerUser || 10)) {
      return NextResponse.json(
        { error: 'You have reached your request limit' },
        { status: 400 }
      )
    }

    // Create request
    const newRequest = await prisma.request.create({
      data: {
        userId: session.id,
        bookId,
        title,
        author,
        coverUrl,
        description,
        isbn,
        publishedYear,
        mediaType,
        status: settings?.autoApprove ? 'APPROVED' : 'PENDING',
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatar: true,
          },
        },
      },
    })

    return NextResponse.json(newRequest, { status: 201 })
  } catch (error) {
    console.error('Create request error:', error)
    return NextResponse.json(
      { error: 'Failed to create request' },
      { status: 500 }
    )
  }
}
