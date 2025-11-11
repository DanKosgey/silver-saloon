"use client"

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { 
  Calendar, 
  Clock, 
  User, 
  Scissors,
  ChevronLeft,
  ChevronRight,
  Plus
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { bookingsDb, type Booking } from "@/lib/db/bookings"
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns"
import { useAuth } from '@/contexts/auth-context'

export default function BookingCalendar() {
  const { user, isLoading: authLoading } = useAuth()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [bookings, setBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const { toast } = useToast()

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login')
      }
    }
  }, [user, authLoading, router])

  useEffect(() => {
    fetchBookings()
  }, [currentDate])

  const fetchBookings = async () => {
    try {
      setIsLoading(true)
      // Get bookings for the current month
      const startDate = format(startOfMonth(currentDate), 'yyyy-MM-dd')
      const endDate = format(endOfMonth(currentDate), 'yyyy-MM-dd')
      const data = await bookingsDb.getByDateRange(startDate, endDate)
      setBookings(data)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch bookings",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const nextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1))
  }

  const prevMonth = () => {
    setCurrentDate(subMonths(currentDate, 1))
  }

  const getBookingsForDate = (date: Date) => {
    return bookings.filter(booking => 
      isSameDay(new Date(booking.appointment_date), date)
    )
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'in_progress': return 'bg-blue-100 text-blue-800'
      case 'confirmed': return 'bg-purple-100 text-purple-800'
      case 'booked': return 'bg-yellow-100 text-yellow-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })
  
  // Get the first day of the month and determine how many days from the previous month to show
  const firstDayOfMonth = monthStart.getDay() // 0 = Sunday, 1 = Monday, etc.
  const daysFromPrevMonth = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1 // Adjust for Monday-first calendar
  
  // Get the last day of the month and determine how many days from the next month to show
  const lastDayOfMonth = monthEnd.getDay()
  const daysFromNextMonth = lastDayOfMonth === 0 ? 0 : 7 - lastDayOfMonth

  if (authLoading || isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-4xl font-bold text-purple-900 mb-2">Booking Calendar</h1>
              <p className="text-gray-600">View and manage your salon appointments</p>
            </div>
            <Button asChild className="bg-purple-600 hover:bg-purple-700">
              <Link href="/admin/bookings/new">
                <Plus className="mr-2 h-4 w-4" />
                New Booking
              </Link>
            </Button>
          </div>
          
          {/* Calendar Navigation */}
          <div className="flex items-center justify-between bg-white rounded-xl shadow-lg p-4">
            <Button variant="outline" onClick={prevMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-2xl font-bold text-purple-900">
              {format(currentDate, 'MMMM yyyy')}
            </h2>
            <Button variant="outline" onClick={nextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 border-b">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
              <div key={day} className="p-4 text-center font-semibold text-purple-700 border-r last:border-r-0">
                {day}
              </div>
            ))}
          </div>
          
          {/* Calendar Days */}
          <div className="grid grid-cols-7">
            {/* Previous month days */}
            {Array.from({ length: daysFromPrevMonth }).map((_, index) => {
              const date = new Date(monthStart)
              date.setDate(date.getDate() - (daysFromPrevMonth - index))
              return (
                <div key={`prev-${index}`} className="min-h-32 p-2 border-r border-b last:border-r-0 bg-gray-50">
                  <div className="text-gray-400 text-sm">{format(date, 'd')}</div>
                </div>
              )
            })}
            
            {/* Current month days */}
            {daysInMonth.map((day, index) => {
              const dayBookings = getBookingsForDate(day)
              const isToday = isSameDay(day, new Date())
              
              return (
                <div 
                  key={`current-${index}`} 
                  className={`min-h-32 p-2 border-r border-b last:border-r-0 ${
                    isToday ? 'bg-purple-50' : ''
                  } ${
                    !isSameMonth(day, currentDate) ? 'bg-gray-50' : ''
                  }`}
                >
                  <div className={`text-sm font-medium ${
                    isToday ? 'text-purple-600' : 'text-gray-900'
                  }`}>
                    {format(day, 'd')}
                  </div>
                  
                  {/* Bookings for this day */}
                  <div className="mt-1 space-y-1 max-h-24 overflow-y-auto">
                    {dayBookings.slice(0, 3).map(booking => (
                      <div 
                        key={booking.id}
                        className="text-xs p-1 rounded cursor-pointer hover:bg-gray-100"
                        onClick={() => router.push(`/admin/bookings/${booking.id}`)}
                      >
                        <div className="font-medium truncate">{booking.customer_name}</div>
                        <div className="flex items-center gap-1 mt-1">
                          <Clock className="h-3 w-3" />
                          <span>{booking.appointment_time}</span>
                        </div>
                        <Badge className={`${getStatusColor(booking.status)} mt-1 px-1 py-0 text-xs`}>
                          {booking.service_type}
                        </Badge>
                      </div>
                    ))}
                    {dayBookings.length > 3 && (
                      <div className="text-xs text-gray-500">
                        +{dayBookings.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
            
            {/* Next month days */}
            {Array.from({ length: daysFromNextMonth }).map((_, index) => {
              const date = new Date(monthEnd)
              date.setDate(date.getDate() + index + 1)
              return (
                <div key={`next-${index}`} className="min-h-32 p-2 border-r border-b last:border-r-0 bg-gray-50">
                  <div className="text-gray-400 text-sm">{format(date, 'd')}</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-6 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-purple-900 mb-4">Booking Status Legend</h3>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-100 border border-yellow-300"></div>
              <span className="text-sm">Booked</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-purple-100 border border-purple-300"></div>
              <span className="text-sm">Confirmed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-100 border border-blue-300"></div>
              <span className="text-sm">In Progress</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-100 border border-green-300"></div>
              <span className="text-sm">Completed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-100 border border-red-300"></div>
              <span className="text-sm">Cancelled</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}