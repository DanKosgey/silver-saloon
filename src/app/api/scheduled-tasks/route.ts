import { NextResponse } from 'next/server'
import { runScheduledTask, runAllScheduledTasks } from '@/lib/scheduled-tasks/runner'

// POST /api/scheduled-tasks - Run scheduled tasks
export async function POST(request: Request) {
  try {
    const { task } = await request.json()
    
    // In a production environment, you should add authentication here
    // For now, we'll allow anyone to trigger tasks (not recommended for production)
    
    if (task) {
      const result = await runScheduledTask(task)
      return NextResponse.json({ 
        message: `Task ${task} completed`,
        result 
      })
    } else {
      const results = await runAllScheduledTasks()
      return NextResponse.json({ 
        message: 'All tasks completed',
        results 
      })
    }
  } catch (error: any) {
    console.error('Error running scheduled task:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to run scheduled task' },
      { status: 500 }
    )
  }
}