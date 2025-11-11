#!/usr/bin/env node

// Script to run scheduled tasks
// This can be run as a cron job or manually

import { runAllScheduledTasks } from '@/lib/scheduled-tasks/runner'

async function main() {
  console.log('📅 Running scheduled tasks...')
  
  try {
    const results = await runAllScheduledTasks()
    console.log('✅ All scheduled tasks completed successfully')
    console.log('Results:', JSON.stringify(results, null, 2))
    process.exit(0)
  } catch (error) {
    console.error('❌ Scheduled tasks failed:', error)
    process.exit(1)
  }
}

// Only run if this file is executed directly (not imported)
if (require.main === module) {
  main().catch(console.error)
}