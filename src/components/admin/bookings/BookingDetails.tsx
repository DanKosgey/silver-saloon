"use client"

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  Mail, 
  Scissors, 
  CheckCircle, 
  Edit, 
  ArrowLeft,
  Trash2
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { bookingsDb, type Booking } from "@/lib/db/bookings"
import { useAuth } from '@/contexts/auth-context'

export default function BookingDetails({ bookingId }: { bookingId: string }) {
  const { user, isLoading: authLoading } = useAuth()
  const [booking, setBooking] = useState<Booking | null>(null)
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
    if (bookingId) {
      fetchBooking()
    }
  }, [bookingId])

  const fetchBooking = async () => {
    try {
      setIsLoading(true)
      const data = await bookingsDb.getById(bookingId)
      setBooking(data)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch booking details",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteBooking = async () => {
    if (!booking) return

    if (!confirm("Are you sure you want to delete this booking?")) return

    try {
      await bookingsDb.delete(booking.id)
      toast({
        title: "Success",
        description: "Booking deleted successfully",
      })
      router.push('/admin/bookings')
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete booking",
        variant: "destructive",
      })
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-300'
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-300'
      case 'confirmed': return 'bg-purple-100 text-purple-800 border-purple-300'
      case 'booked': return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-300'
      default: return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  if (isLoading || authLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Booking Not Found</h2>
          <p className="text-gray-600 mb-4">The booking you're looking for doesn't exist or has been deleted.</p>
          <Button asChild>
            <Link href="/admin/bookings">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Bookings
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="mb-6">
          <Button asChild variant="outline" className="mb-4">
            <Link href="/admin/bookings">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Bookings
            </Link>
          </Button>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-purple-900 mb-2">Booking Details</h1>
              <p className="text-gray-600">View and manage this booking</p>
            </div>
            <Badge className={`${getStatusColor(booking.status)} px-3 py-1 text-sm font-semibold border text-lg`}>
              {booking.status.replace('_', ' ')}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Customer Information */}
          <div className="lg:col-span-2">
            <Card className="bg-white rounded-xl shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-900">
                  <User className="text-purple-500" />
                  Customer Information
                </CardTitle>
                <CardDescription>Details about the customer</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Full Name</label>
                    <p className="text-lg font-medium">{booking.customer_name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Phone Number</label>
                    <p className="text-lg font-medium">{booking.customer_phone}</p>
                  </div>
                  {booking.customer_email && (
                    <div>
                      <label className="text-sm font-semibold text-gray-600">Email Address</label>
                      <p className="text-lg font-medium">{booking.customer_email}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Service Information */}
            <Card className="bg-white rounded-xl shadow-lg mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-900">
                  <Scissors className="text-purple-500" />
                  Service Information
                </CardTitle>
                <CardDescription>Details about the booked service</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Service Type</label>
                    <p className="text-lg font-medium">{booking.service_type}</p>
                  </div>
                  {booking.service_category && (
                    <div>
                      <label className="text-sm font-semibold text-gray-600">Service Category</label>
                      <p className="text-lg font-medium capitalize">{booking.service_category}</p>
                    </div>
                  )}
                  {booking.stylist && (
                    <div>
                      <label className="text-sm font-semibold text-gray-600">Stylist</label>
                      <p className="text-lg font-medium">{booking.stylist}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Appointment Information */}
            <Card className="bg-white rounded-xl shadow-lg mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-900">
                  <Calendar className="text-purple-500" />
                  Appointment Information
                </CardTitle>
                <CardDescription>Date and time of the appointment</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="text-purple-500" size={20} />
                    <div>
                      <label className="text-sm font-semibold text-gray-600">Date</label>
                      <p className="text-lg font-medium">{new Date(booking.appointment_date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="text-purple-500" size={20} />
                    <div>
                      <label className="text-sm font-semibold text-gray-600">Time</label>
                      <p className="text-lg font-medium">{booking.appointment_time}</p>
                    </div>
                  </div>
                </div>
                {booking.notes && (
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Special Requests</label>
                    <p className="text-lg font-medium">{booking.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Actions */}
          <div>
            <Card className="bg-white rounded-xl shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-900">
                  <CheckCircle className="text-purple-500" />
                  Actions
                </CardTitle>
                <CardDescription>Manage this booking</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  className="w-full bg-purple-600 hover:bg-purple-700"
                  onClick={() => router.push(`/admin/bookings/${booking.id}/edit`)}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Booking
                </Button>
                
                <div className="pt-4 border-t border-gray-200">
                  <h3 className="font-semibold text-gray-800 mb-2">Status Updates</h3>
                  <div className="space-y-2">
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => router.push(`/admin/bookings/${booking.id}/edit?status=confirmed`)}
                    >
                      Mark as Confirmed
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => router.push(`/admin/bookings/${booking.id}/edit?status=in_progress`)}
                    >
                      Mark as In Progress
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => router.push(`/admin/bookings/${booking.id}/edit?status=completed`)}
                    >
                      Mark as Completed
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => router.push(`/admin/bookings/${booking.id}/edit?status=cancelled`)}
                    >
                      Mark as Cancelled
                    </Button>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-gray-200 pt-4">
                <Button 
                  variant="destructive" 
                  className="w-full"
                  onClick={handleDeleteBooking}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Booking
                </Button>
              </CardFooter>
            </Card>

            {/* Metadata */}
            <Card className="bg-white rounded-xl shadow-lg mt-6">
              <CardHeader>
                <CardTitle className="text-purple-900">Booking Metadata</CardTitle>
                <CardDescription>Technical information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm">
                  <span className="font-semibold text-gray-600">Booking ID:</span>
                  <p className="font-mono text-gray-800">{booking.id}</p>
                </div>
                <div className="text-sm">
                  <span className="font-semibold text-gray-600">Created:</span>
                  <p className="text-gray-800">{new Date(booking.created_at).toLocaleString()}</p>
                </div>
                <div className="text-sm">
                  <span className="font-semibold text-gray-600">Last Updated:</span>
                  <p className="text-gray-800">{new Date(booking.updated_at).toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}