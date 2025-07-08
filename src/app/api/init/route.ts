import { NextResponse } from 'next/server'
import { initializeDatabase } from '@/lib/init-db'

export async function GET() {
  try {
    console.log('🚀 Initializing database...')
    
    const adminUser = await initializeDatabase()
    
    if (adminUser) {
      return NextResponse.json({
        success: true,
        message: 'Database initialized successfully',
        adminUser: {
          id: adminUser.id,
          name: adminUser.name,
          email: adminUser.email,
          username: adminUser.username,
          isSuperAdmin: adminUser.isSuperAdmin,
        }
      })
    } else {
      return NextResponse.json({
        success: false,
        message: 'Failed to initialize database'
      }, { status: 500 })
    }
  } catch (error) {
    console.error('❌ Database initialization error:', error)
    return NextResponse.json({
      success: false,
      message: 'Database initialization failed',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
} 