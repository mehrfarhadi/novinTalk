import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/server/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const tags = await prisma.productTag.findMany({
      where: {
        userId: session.user.id
      },
      include: {
        _count: {
          select: {
            products: true
          }
        }
      },
      orderBy: { name: 'asc' }
    })

    return NextResponse.json(tags)

  } catch (error) {
    console.error('Error fetching tags:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name } = body

    if (!name) {
      return NextResponse.json({ 
        error: 'Tag name is required' 
      }, { status: 400 })
    }

    // Check if tag already exists
    const existingTag = await prisma.productTag.findFirst({
      where: {
        name,
        userId: session.user.id
      }
    })

    if (existingTag) {
      return NextResponse.json({ 
        error: 'Tag already exists' 
      }, { status: 400 })
    }

    const tag = await prisma.productTag.create({
      data: {
        name,
        userId: session.user.id
      }
    })

    return NextResponse.json(tag, { status: 201 })

  } catch (error) {
    console.error('Error creating tag:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
} 