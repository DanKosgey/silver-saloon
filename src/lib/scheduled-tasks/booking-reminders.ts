// Scheduled task for sending booking reminders
import { bookingsDb } from '@/lib/db/bookings'
import { emailService } from '@/lib/notifications/email-service'

// Send reminders for bookings scheduled for tomorrow
export async function sendBookingReminders() {
  try {
    console.log('🔔 Running booking reminder task...')
    
    // Get tomorrow's date
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const tomorrowString = tomorrow.toISOString().split('T')[0]
    
    // Get all bookings for tomorrow that are confirmed
    const bookings = await bookingsDb.getByDateRange(tomorrowString, tomorrowString)
    const confirmedBookings = bookings.filter(booking => booking.status === 'confirmed')
    
    console.log(`Found ${confirmedBookings.length} confirmed bookings for tomorrow`)
    
    // Send reminders for each booking
    let successCount = 0
    let errorCount = 0
    
    for (const booking of confirmedBookings) {
      try {
        if (booking.customer_email) {
          const success = await emailService.sendBookingReminder(booking)
          if (success) {
            successCount++
            console.log(`✅ Reminder sent for booking ${booking.id}`)
          } else {
            errorCount++
            console.log(`❌ Failed to send reminder for booking ${booking.id}`)
          }
        } else {
          console.log(`⏭️  Skipping reminder for booking ${booking.id} (no email)`)
        }
      } catch (error) {
        errorCount++
        console.error(`Error sending reminder for booking ${booking.id}:`, error)
      }
    }
    
    console.log(`🔔 Booking reminder task completed. Success: ${successCount}, Errors: ${errorCount}`)
    return { success: successCount, errors: errorCount }
  } catch (error) {
    console.error('Error in sendBookingReminders:', error)
    throw error
  }
}

// Check for overdue bookings (bookings that were marked as "in progress" but not completed)
export async function checkOverdueBookings() {
  try {
    console.log('🔍 Checking for overdue bookings...')
    
    // Get bookings from 2 days ago that are still in progress
    const twoDaysAgo = new Date()
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2)
    const twoDaysAgoString = twoDaysAgo.toISOString().split('T')[0]
    
    const bookings = await bookingsDb.getByDateRange(twoDaysAgoString, twoDaysAgoString)
    const inProgressBookings = bookings.filter(booking => booking.status === 'in_progress')
    
    console.log(`Found ${inProgressBookings.length} potentially overdue bookings`)
    
    // For now, we'll just log them
    // In a real implementation, you might want to send notifications to staff
    for (const booking of inProgressBookings) {
      console.log(`⚠️  Potentially overdue booking: ${booking.id} (${booking.customer_name})`)
    }
    
    return inProgressBookings.length
  } catch (error) {
    console.error('Error in checkOverdueBookings:', error)
    throw error
  }
}