#!/usr/bin/env node

import { spawn } from 'child_process'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

/**
 * @param {string} url
 * @param {number} [maxAttempts]
 */
async function waitForServer(url, maxAttempts = 30) {
  console.log(`⏳ Waiting for server to start at ${url}...`)
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetch(url)
      if (response.ok) {
        console.log('✅ Server is ready!')
        return true
      }
    } catch (error) {
      // Server not ready yet
    }
    
    if (attempt < maxAttempts) {
      console.log(`⏳ Attempt ${attempt}/${maxAttempts} - Server not ready yet, waiting 2 seconds...`)
      await new Promise(resolve => setTimeout(resolve, 2000))
    }
  }
  
  console.log('❌ Server failed to start within expected time')
  return false
}

/**
 * @param {string} baseUrl
 */
async function initializeDatabase(baseUrl) {
  try {
    console.log('🚀 Initializing database...')
    
    const response = await fetch(`${baseUrl}/api/init`)
    const data = await response.json()
    
    if (data.success) {
      console.log('✅ Database initialized successfully!')
      if (data.adminUser) {
        console.log('👤 Admin user:', data.adminUser)
      }
    } else {
      console.log('❌ Database initialization failed:', data.message)
    }
    
    return data.success
  } catch (error) {
    console.error('❌ Error initializing database:', error instanceof Error ? error.message : String(error))
    return false
  }
}

function startNextApp() {
  console.log('🚀 Starting Next.js application...')
  
  const nextProcess = spawn('npm', ['run', 'dev'], {
    stdio: 'inherit',
    shell: true,
    cwd: join(__dirname, '..')
  })
  
  return nextProcess
}

async function main() {
  const baseUrl = process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'
  
  console.log('🎯 Starting application with database initialization...')
  
  // Start the Next.js app
  const nextProcess = startNextApp()
  
  // Wait for server to be ready
  const serverReady = await waitForServer(baseUrl)
  
  if (serverReady) {
    // Initialize database
    await initializeDatabase(baseUrl)
  }
  
  // Handle process termination
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down...')
    nextProcess.kill('SIGINT')
    process.exit(0)
  })
  
  process.on('SIGTERM', () => {
    console.log('\n🛑 Shutting down...')
    nextProcess.kill('SIGTERM')
    process.exit(0)
  })
}

main().catch(error => {
  console.error('❌ Startup error:', error)
  process.exit(1)
}) 