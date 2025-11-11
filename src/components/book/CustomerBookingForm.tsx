"use client"

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { Calendar, Clock, User, Phone, Mail, Scissors, Palette, Heart } from "lucide-react"
import { bookingsDb } from "@/lib/db/bookings"
import { servicesDb, type SalonService } from "@/lib/db/services"
import { stylistsDb, type Stylist } from "@/lib/db/stylists"
import { useRouter } from "next/navigation"

export default function CustomerBookingForm() {
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [serviceType, setServiceType] = useState('')
  const [stylist, setStylist] = useState('')
  const [appointmentDate, setAppointmentDate] = useState('')
  const [appointmentTime, setAppointmentTime] = useState('')
  const [notes, setNotes] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isClient, setIsClient] = useState(false)
  const [services, setServices] = useState<SalonService[]>([])
  const [stylists, setStylists] = useState<Stylist[]>([])
  const { toast } = useToast()
  const router = useRouter()

  // Initialize on client side
  useEffect(() => {
    setIsClient(true)
    fetchServicesAndStylists()
  }, [])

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    if (!customerName || !customerPhone || !serviceType || !appointmentDate || !appointmentTime) {
      setError("Please fill in all required fields")
      return
    }

    // Basic validation for phone number format
    const phoneRegex = /^(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/
    if (!phoneRegex.test(customerPhone)) {
      setError("Please enter a valid phone number")
      return
    }

    // Basic validation for customer name (at least 2 characters)
    if (customerName.trim().length < 2) {
      setError("Please enter a valid name (at least 2 characters)")
      return
    }

    // Basic validation for appointment date (must be today or in the future)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const selectedDate = new Date(appointmentDate)
    if (selectedDate < today) {
      setError("Please select a date today or in the future")
      return
    }

    setIsLoading(true)
    setError(null)
    
    try {
      // Create booking
      const bookingData = {
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim() || undefined,
        customer_phone: customerPhone.trim(),
        service_type: serviceType,
        stylist: stylist || undefined,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
        notes: notes.trim() || undefined,
        status: 'booked' as const
      }

      await bookingsDb.create(bookingData)
      
      toast({
        title: "Booking Confirmed!",
        description: `Your appointment for ${serviceType} has been booked for ${new Date(appointmentDate).toLocaleDateString()} at ${appointmentTime}. We'll contact you to confirm.`,
      })
      
      // Reset form
      setCustomerName('')
      setCustomerEmail('')
      setCustomerPhone('')
      setServiceType('')
      setStylist('')
      setAppointmentDate('')
      setAppointmentTime('')
      setNotes('')
    } catch (error: any) {
      console.error("Error booking appointment:", error)
      setError("Failed to book your appointment. Please try again.")
      toast({
        title: "Error",
        description: "Failed to book your appointment. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Don't render the animated elements on the server
  if (!isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 text-white relative overflow-hidden">
        <div className="container mx-auto px-4 py-8 relative z-10">
          <div className="max-w-2xl mx-auto mb-12 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-purple-500">
              Book Your Salon Session
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Book your salon appointment in real-time. Just enter your details below.
            </p>
          </div>
          
          <div className="max-w-2xl mx-auto">
            <Card className="bg-white border border-pink-200 rounded-2xl overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-pink-100 to-purple-100 pb-8 pt-6">
                <div className="flex items-center justify-center mb-4">
                  <div className="p-3 rounded-full bg-pink-200">
                    <Calendar className="h-8 w-8 text-pink-600" />
                  </div>
                </div>
                <CardTitle className="text-2xl font-bold text-center text-pink-800">Book Your Session</CardTitle>
                <CardDescription className="text-center text-pink-600">
                  Enter your information to book your salon appointment
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleSubmit}>
                <CardContent className="space-y-6 py-6">
                  <div className="space-y-2">
                    <Label htmlFor="customerName" className="text-pink-700 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Full Name *
                    </Label>
                    <Input
                      id="customerName"
                      placeholder="e.g., Jane Doe"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                      className="border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customerEmail" className="text-pink-700 flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email (Optional)
                    </Label>
                    <Input
                      id="customerEmail"
                      type="email"
                      placeholder="e.g., janedoe@email.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customerPhone" className="text-pink-700 flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Phone Number *
                    </Label>
                    <Input
                      id="customerPhone"
                      placeholder="e.g., (555) 123-4567"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      required
                      className="border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="serviceType" className="text-pink-700 flex items-center gap-2">
                      <Scissors className="h-4 w-4" />
                      Service *
                    </Label>
                    <select
                      id="serviceType"
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                      required
                      className="w-full border border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl appearance-none"
                    >
                      <option value="">Select a service</option>
                      {services.map(service => (
                        <option key={service.id} value={service.name}>
                          {service.name} - KSh {(service.price / 100).toFixed(2)} ({service.duration} min)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stylist" className="text-pink-700 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Preferred Stylist (Optional)
                    </Label>
                    <select
                      id="stylist"
                      value={stylist}
                      onChange={(e) => setStylist(e.target.value)}
                      className="w-full border border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl appearance-none"
                    >
                      <option value="">No preference</option>
                      {stylists.map(stylist => (
                        <option key={stylist.id} value={stylist.name}>
                          {stylist.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="appointmentDate" className="text-pink-700 flex items-center gap-2">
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
                        className="border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="appointmentTime" className="text-pink-700 flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Time *
                      </Label>
                      <select
                        id="appointmentTime"
                        value={appointmentTime}
                        onChange={(e) => setAppointmentTime(e.target.value)}
                        required
                        className="w-full border border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl appearance-none"
                      >
                        <option value="">Select time</option>
                        {timeSlots.map(time => (
                          <option key={time} value={time}>{time}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes" className="text-pink-700 flex items-center gap-2">
                      <Heart className="h-4 w-4" />
                      Special Requests (Optional)
                    </Label>
                    <textarea
                      id="notes"
                      placeholder="Any special requests or notes..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      className="w-full border border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-4 text-lg rounded-xl"
                    />
                  </div>
                  {error && (
                    <div className="text-red-600 text-sm bg-red-50 p-4 rounded-xl border border-red-200">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">Error:</span> {error}
                      </div>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="pb-8">
                  <Button 
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 py-6 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300" 
                    type="submit" 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Booking...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Book Session
                      </div>
                    )}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 text-white relative overflow-hidden">
      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="max-w-2xl mx-auto mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-purple-500">
            Book Your Salon Session
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Book your salon appointment in real-time. Just enter your details below.
          </p>
        </div>
        
        <div className="max-w-2xl mx-auto">
          <Card className="bg-white border border-pink-200 rounded-2xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-pink-100 to-purple-100 pb-8 pt-6">
              <div className="flex items-center justify-center mb-4">
                <div className="p-3 rounded-full bg-pink-200">
                  <Calendar className="h-8 w-8 text-pink-600" />
                </div>
              </div>
              <CardTitle className="text-2xl font-bold text-center text-pink-800">Book Your Session</CardTitle>
              <CardDescription className="text-center text-pink-600">
                Enter your information to book your salon appointment
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-6 py-6">
                <div className="space-y-2">
                  <Label htmlFor="customerName" className="text-pink-700 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Full Name *
                  </Label>
                  <Input
                    id="customerName"
                    placeholder="e.g., Jane Doe"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    className="border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerEmail" className="text-pink-700 flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email (Optional)
                  </Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    placeholder="e.g., janedoe@email.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerPhone" className="text-pink-700 flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Phone Number *
                  </Label>
                  <Input
                    id="customerPhone"
                    placeholder="e.g., (555) 123-4567"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    required
                    className="border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="serviceType" className="text-pink-700 flex items-center gap-2">
                    <Scissors className="h-4 w-4" />
                    Service *
                  </Label>
                  <select
                    id="serviceType"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    required
                    className="w-full border border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl appearance-none"
                  >
                    <option value="">Select a service</option>
                    {services.map(service => (
                      <option key={service.id} value={service.name}>
                        {service.name} - KSh {(service.price / 100).toFixed(2)} ({service.duration} min)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stylist" className="text-pink-700 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Preferred Stylist (Optional)
                  </Label>
                  <select
                    id="stylist"
                    value={stylist}
                    onChange={(e) => setStylist(e.target.value)}
                    className="w-full border border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl appearance-none"
                  >
                    <option value="">No preference</option>
                    {stylists.map(stylist => (
                      <option key={stylist.id} value={stylist.name}>
                        {stylist.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="appointmentDate" className="text-pink-700 flex items-center gap-2">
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
                      className="border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="appointmentTime" className="text-pink-700 flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Time *
                    </Label>
                    <select
                      id="appointmentTime"
                      value={appointmentTime}
                      onChange={(e) => setAppointmentTime(e.target.value)}
                      required
                      className="w-full border border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl appearance-none"
                    >
                      <option value="">Select time</option>
                      {timeSlots.map(time => (
                        <option key={time} value={time}>{time}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes" className="text-pink-700 flex items-center gap-2">
                    <Heart className="h-4 w-4" />
                    Special Requests (Optional)
                  </Label>
                  <textarea
                    id="notes"
                    placeholder="Any special requests or notes..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="w-full border border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-4 text-lg rounded-xl"
                  />
                </div>
                {error && (
                  <div className="text-red-600 text-sm bg-red-50 p-4 rounded-xl border border-red-200">
                    <div className="flex items-center gap-2">
                      <span className="font-bold">Error:</span> {error}
                    </div>
                  </div>
                )}
              </CardContent>
              <CardFooter className="pb-8">
                <Button 
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 py-6 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300" 
                  type="submit" 
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Booking...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Book Session
                    </div>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>

          {/* Services Preview */}
          <div className="mt-10">
            <h2 className="text-3xl font-bold text-center text-pink-800 mb-6">Our Services</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {services.map(service => (
                <Card key={service.id} className="border-pink-200 hover:border-pink-400 transition-all duration-300 hover:shadow-lg">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-pink-100">
                        <Scissors className="h-5 w-5 text-pink-600" />
                      </div>
                      <CardTitle className="text-lg font-bold text-pink-800">{service.name}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600">{service.description}</p>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Duration:</span> {service.duration} minutes
                      </p>
                      <p className="text-lg font-bold text-pink-600">KSh {(service.price / 100).toFixed(2)}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}