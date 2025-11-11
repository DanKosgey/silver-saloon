"use client"

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  Mail, 
  Scissors, 
  ArrowLeft,
  Save
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { bookingsDb, type Booking } from "@/lib/db/bookings"
import { servicesDb, type SalonService } from "@/lib/db/services"
import { stylistsDb, type Stylist } from "@/lib/db/stylists"
import { useAuth } from '@/contexts/auth-context'

export default function EditBookingForm({ bookingId }: { bookingId: string }) {
  const { user, isLoading: authLoading } = useAuth()
  const [booking, setBooking] = useState<Booking | null>(null)
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [serviceType, setServiceType] = useState('')
  const [stylist, setStylist] = useState('')
  const [appointmentDate, setAppointmentDate] = useState('')
  const [appointmentTime, setAppointmentTime] = useState('')
  const [status, setStatus] = useState('')
  const [notes, setNotes] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [services, setServices] = useState<SalonService[]>([])
  const [stylists, setStylists] = useState<Stylist[]>([])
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
      Promise.all([
        fetchBooking(),
        fetchServicesAndStylists()
      ])
    }
  }, [bookingId])

  useEffect(() => {
    // Check for status query parameter to pre-select status
    const urlParams = new URLSearchParams(window.location.search)
    const statusParam = urlParams.get('status')
    if (statusParam) {
      setStatus(statusParam)
    }
  }, [])

  const fetchBooking = async () => {
    try {
      setIsLoading(true)
      const data = await bookingsDb.getById(bookingId)
      if (data) {
        setBooking(data)
        setCustomerName(data.customer_name)
        setCustomerEmail(data.customer_email || '')
        setCustomerPhone(data.customer_phone)
        setServiceType(data.service_type)
        setStylist(data.stylist || '')
        setAppointmentDate(data.appointment_date)
        setAppointmentTime(data.appointment_time)
        setStatus(data.status)
        setNotes(data.notes || '')
      }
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

  const fetchServicesAndStylists = async () => {
    try {
      const [servicesData, stylistsData] = await Promise.all([
        servicesDb.getAll(),
        stylistsDb.getAll()
      ])
      setServices(servicesData)
      setStylists(stylistsData)
    } catch (error) {
      console.error("Error fetching services and stylists:", error)
      toast({
        title: "Error",
        description: "Failed to load services and stylists",
        variant: "destructive",
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!booking) return

    // Validation
    if (!customerName || !customerPhone || !serviceType || !appointmentDate || !appointmentTime || !status) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)
    
    try {
      const updateData = {
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim() || undefined,
        customer_phone: customerPhone.trim(),
        service_type: serviceType,
        stylist: stylist || undefined,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
        status: status as any,
        notes: notes.trim() || undefined
      }

      await bookingsDb.update(booking.id, updateData)
      
      toast({
        title: "Success",
        description: "Booking updated successfully",
      })
      
      router.push(`/admin/bookings/${booking.id}`)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update booking",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Get min date for appointment (today)
  const getMinDate = () => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  }

  // Time slots for appointments
  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
    '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'
  ]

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
          <p className="text-gray-600 mb-4">The booking you're trying to edit doesn't exist or has been deleted.</p>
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
            <Link href={`/admin/bookings/${booking.id}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Booking
            </Link>
          </Button>
          <h1 className="text-3xl font-bold text-purple-900 mb-2">Edit Booking</h1>
          <p className="text-gray-600">Update the details for this booking</p>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="bg-white rounded-xl shadow-lg">
            <CardHeader>
              <CardTitle className="text-purple-900">Booking Information</CardTitle>
              <CardDescription>Edit the details for booking #{booking.id.substring(0, 8)}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Customer Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Customer Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="customerName" className="text-purple-700 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Full Name *
                    </Label>
                    <Input
                      id="customerName"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                      className="border-purple-200 focus:border-purple-500 focus:ring-purple-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customerPhone" className="text-purple-700 flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Phone Number *
                    </Label>
                    <Input
                      id="customerPhone"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      required
                      className="border-purple-200 focus:border-purple-500 focus:ring-purple-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customerEmail" className="text-purple-700 flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email (Optional)
                    </Label>
                    <Input
                      id="customerEmail"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="border-purple-200 focus:border-purple-500 focus:ring-purple-500"
                    />
                  </div>
                </div>
              </div>

              {/* Service Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Service Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="serviceType" className="text-purple-700 flex items-center gap-2">
                      <Scissors className="h-4 w-4" />
                      Service Type *
                    </Label>
                    <Select value={serviceType} onValueChange={setServiceType}>
                      <SelectTrigger className="border-purple-200 focus:border-purple-500 focus:ring-purple-500">
                        <SelectValue placeholder="Select a service" />
                      </SelectTrigger>
                      <SelectContent>
                        {services.map(service => (
                          <SelectItem key={service.id} value={service.name}>
                            {service.name} - KSh {(service.price / 100).toFixed(2)} ({service.duration} min)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stylist" className="text-purple-700 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Stylist (Optional)
                    </Label>
                    <Select value={stylist} onValueChange={setStylist}>
                      <SelectTrigger className="border-purple-200 focus:border-purple-500 focus:ring-purple-500">
                        <SelectValue placeholder="Assign a stylist" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">No stylist assigned</SelectItem>
                        {stylists.map(stylist => (
                          <SelectItem key={stylist.id} value={stylist.name}>
                            {stylist.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Appointment Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Appointment Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="appointmentDate" className="text-purple-700 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Date *
                    </Label>
                    <Input
                      id="appointmentDate"
                      type="date"
                      value={appointmentDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      min={getMinDate()}
                      required
                      className="border-purple-200 focus:border-purple-500 focus:ring-purple-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="appointmentTime" className="text-purple-700 flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Time *
                    </Label>
                    <Select value={appointmentTime} onValueChange={setAppointmentTime}>
                      <SelectTrigger className="border-purple-200 focus:border-purple-500 focus:ring-purple-500">
                        <SelectValue placeholder="Select time" />
                      </SelectTrigger>
                      <SelectContent>
                        {timeSlots.map(time => (
                          <SelectItem key={time} value={time}>{time}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status" className="text-purple-700 flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Status *
                    </Label>
                    <Select value={status} onValueChange={setStatus} required>
                      <SelectTrigger className="border-purple-200 focus:border-purple-500 focus:ring-purple-500">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="booked">Booked</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes" className="text-purple-700 flex items-center gap-2">
                  <Scissors className="h-4 w-4" />
                  Special Requests / Notes
                </Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any special requests or notes..."
                  className="border-purple-200 focus:border-purple-500 focus:ring-purple-500"
                  rows={3}
                />
              </div>
            </CardContent>
            <CardFooter className="border-t border-gray-200 pt-6">
              <Button 
                className="w-full bg-purple-600 hover:bg-purple-700"
                type="submit"
                disabled={isSaving}
              >
                {isSaving ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Save className="h-4 w-4" />
                    Save Changes
                  </div>
                )}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </div>
    </div>
  )
}