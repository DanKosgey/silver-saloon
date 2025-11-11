import { emailService } from '@/lib/notifications/email-service'

// Define types for our bookings
export type BookingStatus = 'booked' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'

export interface Booking {
  id: string
  customer_name: string
  customer_email?: string
  customer_phone: string
  service_type: string
  service_category?: string
  appointment_date: string // YYYY-MM-DD
  appointment_time: string // HH:MM
  stylist?: string
  status: BookingStatus
  notes?: string
  created_at: string
  updated_at: string
  deleted_at?: string
}

export interface BookingInsert {
  customer_name: string
  customer_email?: string
  customer_phone: string
  service_type: string
  service_category?: string
  appointment_date: string // YYYY-MM-DD
  appointment_time: string // HH:MM
  stylist?: string
  status?: BookingStatus
  notes?: string
}

export interface BookingUpdate {
  customer_name?: string
  customer_email?: string
  customer_phone?: string
  service_type?: string
  service_category?: string
  appointment_date?: string // YYYY-MM-DD
  appointment_time?: string // HH:MM
  stylist?: string
  status?: BookingStatus
  notes?: string
  deleted_at?: string
}

// Helper function to handle API requests
const apiRequest = async (url: string, options: RequestInit = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`)
  }
  
  return response.json()
}

// Helper function to send notifications
const sendBookingNotifications = async (booking: Booking, action: 'created' | 'updated' | 'status_changed', oldStatus?: string) => {
  try {
    // Only send notifications if customer has provided an email
    if (booking.customer_email) {
      switch (action) {
        case 'created':
          await emailService.sendBookingConfirmation(booking)
          break
        case 'status_changed':
          if (oldStatus) {
            await emailService.sendBookingStatusUpdate(booking, oldStatus)
          }
          break
      }
    }
  } catch (error) {
    console.error('Failed to send booking notification:', error)
    // Don't throw error as we don't want notification failures to break the booking flow
  }
}

export const bookingsDb = {
  // Get all bookings
  async getAll() {
    try {
      const data = await apiRequest('/api/admin/bookings')
      return data
    } catch (error) {
      console.error('Error in bookingsDb.getAll:', error)
      throw error
    }
  },

  // Get booking by ID
  async getById(id: string) {
    try {
      const data = await apiRequest(`/api/admin/bookings/${id}`)
      return data
    } catch (error) {
      console.error('Error in bookingsDb.getById:', error)
      throw error
    }
  },

  // Get bookings by customer name and phone number (for customer lookup)
  async getByCustomerInfo(customerName: string, phoneNumber: string) {
    try {
      // This would need a specific API endpoint
      // For now, we'll use search as a workaround
      return await this.search(`${customerName} ${phoneNumber}`)
    } catch (error) {
      console.error('Error in bookingsDb.getByCustomerInfo:', error)
      throw error
    }
  },

  // Get bookings by phone number only
  async getByPhoneNumber(phoneNumber: string) {
    try {
      // This would need a specific API endpoint
      // For now, we'll use search as a workaround
      return await this.search(phoneNumber)
    } catch (error) {
      console.error('Error in bookingsDb.getByPhoneNumber:', error)
      throw error
    }
  },

  // Create new booking
  async create(booking: BookingInsert) {
    try {
      const data = await apiRequest('/api/admin/bookings/create', {
        method: 'POST',
        body: JSON.stringify(booking),
      })
      
      // Send confirmation notification
      await sendBookingNotifications(data, 'created')
      
      return data
    } catch (error) {
      console.error('Error in bookingsDb.create:', error)
      throw error
    }
  },

  // Update booking
  async update(id: string, updates: BookingUpdate) {
    try {
      // Get current booking to compare status changes
      const currentBooking = await this.getById(id)
      
      const data = await apiRequest(`/api/admin/bookings/${id}/update`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      })
      
      // Send status update notification if status changed
      if (updates.status && updates.status !== currentBooking.status) {
        await sendBookingNotifications(data, 'status_changed', currentBooking.status)
      }
      
      return data
    } catch (error) {
      console.error('Error in bookingsDb.update:', error)
      throw error
    }
  },

  // Delete booking (soft delete)
  async delete(id: string) {
    try {
      await apiRequest(`/api/admin/bookings/${id}/delete`, {
        method: 'DELETE',
      })
    } catch (error) {
      console.error('Error in bookingsDb.delete:', error)
      throw error
    }
  },

  // Filter bookings by status
  async getByStatus(status: BookingStatus) {
    try {
      // This would need a specific API endpoint
      // For now, we'll fetch all and filter client-side
      const allBookings = await this.getAll()
      return allBookings.filter((booking: Booking) => booking.status === status)
    } catch (error) {
      console.error('Error in bookingsDb.getByStatus:', error)
      throw error
    }
  },

  // Get bookings by date range
  async getByDateRange(startDate: string, endDate: string) {
    try {
      // This would need a specific API endpoint
      // For now, we'll fetch all and filter client-side
      const allBookings = await this.getAll()
      return allBookings.filter((booking: Booking) => 
        booking.appointment_date >= startDate && booking.appointment_date <= endDate
      )
    } catch (error) {
      console.error('Error in bookingsDb.getByDateRange:', error)
      throw error
    }
  },

  // Get bookings by stylist
  async getByStylist(stylist: string) {
    try {
      // This would need a specific API endpoint
      // For now, we'll fetch all and filter client-side
      const allBookings = await this.getAll()
      return allBookings.filter((booking: Booking) => booking.stylist === stylist)
    } catch (error) {
      console.error('Error in bookingsDb.getByStylist:', error)
      throw error
    }
  },

  // Search bookings
  async search(query: string) {
    try {
      // This would need a specific API endpoint
      // For now, we'll fetch all and filter client-side
      const allBookings = await this.getAll()
      return allBookings.filter((booking: Booking) => 
        booking.customer_name.toLowerCase().includes(query.toLowerCase()) ||
        (booking.customer_email && booking.customer_email.toLowerCase().includes(query.toLowerCase())) ||
        booking.customer_phone.includes(query) ||
        booking.service_type.toLowerCase().includes(query.toLowerCase())
      )
    } catch (error) {
      console.error('Error in bookingsDb.search:', error)
      throw error
    }
  },

  // Get upcoming bookings
  async getUpcoming(limit: number = 10) {
    try {
      // This would need a specific API endpoint
      // For now, we'll fetch all and filter client-side
      const allBookings = await this.getAll()
      const today = new Date().toISOString().split('T')[0]
      return allBookings
        .filter((booking: Booking) => booking.appointment_date >= today)
        .sort((a: Booking, b: Booking) => 
          a.appointment_date.localeCompare(b.appointment_date) || 
          a.appointment_time.localeCompare(b.appointment_time)
        )
        .slice(0, limit)
    } catch (error) {
      console.error('Error in bookingsDb.getUpcoming:', error)
      throw error
    }
  }
}