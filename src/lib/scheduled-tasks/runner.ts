// Scheduled task runner
import { sendBookingReminders, checkOverdueBookings } from './booking-reminders'

// Available tasks
const TASKS = {
  'booking-reminders': sendBookingReminders,
  'overdue-bookings': checkOverdueBookings
} as const

type TaskName = keyof typeof TASKS

// Run a specific scheduled task
export async function runScheduledTask(taskName: TaskName) {
  const task = TASKS[taskName]
  
  if (!task) {
    throw new Error(`Unknown task: ${taskName}`)
  }
  
  console.log(`🚀 Running scheduled task: ${taskName}`)
  
  try {
    const result = await task()
    console.log(`✅ Task ${taskName} completed successfully`)
    return result
  } catch (error) {
    console.error(`❌ Task ${taskName} failed:`, error)
    throw error
  }
}

// Run all scheduled tasks
export async function runAllScheduledTasks() {
  console.log('🚀 Running all scheduled tasks...')
  
  const results: Record<string, any> = {}
  
  for (const [taskName, taskFn] of Object.entries(TASKS)) {
    try {
      console.log(`🔄 Running task: ${taskName}`)
      const result = await taskFn()
      results[taskName] = result
      console.log(`✅ Task ${taskName} completed`)
    } catch (error) {
      console.error(`❌ Task ${taskName} failed:`, error)
      results[taskName] = { error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }
  
  console.log('🏁 All scheduled tasks completed')
  return results
}