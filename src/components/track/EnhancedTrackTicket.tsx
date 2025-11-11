"use client"

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, User, Scissors, Search, Phone, UserCircle, Info, Heart, Settings, Sparkles } from "lucide-react"
import { bookingsDb } from "@/lib/db/bookings"
import { useRouter } from "next/navigation"

export default function BookSalonSession() {
  const [customerName, setCustomerName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [service, setService] = useState('')
  const [appointmentDate, setAppointmentDate] = useState('')
  const [bookingsData, setBookingsData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isClient, setIsClient] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  // Initialize particles for background effect
  useEffect(() => {
    setIsClient(true)
    
    // Only run particle initialization on client side
    if (typeof window !== 'undefined') {
      const particlesContainer = document.getElementById('track-particles')
      if (particlesContainer) {
        // Clear any existing particles
        particlesContainer.innerHTML = ''
        
        // Create new particles
        for (let i = 0; i < 50; i++) {
          const particle = document.createElement('div')
          particle.className = 'particle'
          particle.style.left = Math.random() * 100 + '%'
          particle.style.animationDelay = Math.random() * 15 + 's'
          particle.style.animationDuration = (Math.random() * 10 + 10) + 's'
          particlesContainer.appendChild(particle)
        }
      }
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!customerName || !phoneNumber || !service || !appointmentDate) {
      setError("Please fill in all fields")
      return
    }

    // Basic validation for phone number format
    // Allow common phone number formats: (123) 456-7890, 123-456-7890, 123.456.7890, 1234567890
    const phoneRegex = /^(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/
    if (!phoneRegex.test(phoneNumber)) {
      setError("Please enter a valid phone number (e.g., (555) 123-4567 or 555-123-4567)")
      return
    }

    // Basic validation for customer name (at least 2 characters)
    if (customerName.trim().length < 2) {
      setError("Please enter a valid name (at least 2 characters)")
      return
    }

    // Basic validation for appointment date (must be today or in the future)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(appointmentDate);
    if (selectedDate < today) {
      setError("Please select a date today or in the future")
      return
    }

    setIsLoading(true)
    setError(null)
    
    try {
      // Search for existing bookings
      const data = await bookingsDb.getByPhoneNumber(phoneNumber)
      setBookingsData(data)
      
      if (data.length === 0) {
        toast({
          title: "No Bookings Found",
          description: "We couldn't find any bookings with that phone number. You can still book a new appointment!",
        });
      }
    } catch (error: any) {
      console.error("Error searching bookings:", error)
      setError("Failed to search for your bookings. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleContactSupport = () => {
    // Redirect to contact page with customer details
    router.push(`/contact?name=${encodeURIComponent(customerName)}&phone=${encodeURIComponent(phoneNumber)}`)
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed': return 'bg-green-500 text-white'
      case 'in progress': 
      case 'in_progress': return 'bg-blue-500 text-white'
      case 'confirmed': return 'bg-purple-500 text-white'
      case 'booked': 
      case 'pending': return 'bg-yellow-500 text-gray-900'
      case 'cancelled': return 'bg-red-500 text-white'
      default: return 'bg-gray-500 text-white'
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
                    <Search className="h-8 w-8 text-pink-600" />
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
                      <UserCircle className="h-4 w-4" />
                      Full Name
                    </Label>
                    <div className="relative">
                      <Input
                        id="customerName"
                        placeholder="e.g., Jane Doe"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        required
                        className="border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl"
                      />
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-pink-400" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber" className="text-pink-700 flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Phone Number
                    </Label>
                    <div className="relative">
                      <Input
                        id="phoneNumber"
                        placeholder="e.g., (555) 123-4567"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        required
                        className="border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl"
                      />
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-pink-400" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="service" className="text-pink-700 flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Service
                    </Label>
                    <div className="relative">
                      <select
                        id="service"
                        value={service}
                        onChange={(e) => setService(e.target.value)}
                        required
                        className="w-full border border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl appearance-none"
                      >
                        <option value="">Select a service</option>
                        <option value="haircut">Haircut & Styling</option>
                        <option value="coloring">Hair Coloring</option>
                        <option value="treatment">Hair Treatment</option>
                        <option value="extensions">Hair Extensions</option>
                        <option value="makeup">Makeup Application</option>
                        <option value="mani-pedi">Manicure & Pedicure</option>
                      </select>
                      <Settings className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-pink-400" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="appointmentDate" className="text-pink-700 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Preferred Date
                    </Label>
                    <div className="relative">
                      <Input
                        id="appointmentDate"
                        type="date"
                        value={appointmentDate}
                        onChange={(e) => setAppointmentDate(e.target.value)}
                        required
                        className="border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl"
                      />
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-pink-400" />
                    </div>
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
                        <Search className="h-5 w-5" />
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
      {/* Animated Background Particles */}
      <div className="particles" id="track-particles"></div>
      
      {/* Salon-themed Animation Elements */}
      <div className="phone-container">
        <div className="phone-3d">
          <div className="phone-screen">
            <div className="screen-content">
              <div className="status-bar">
                <span>9:41</span>
                <span>📶 🔋</span>
              </div>
              <div className="repair-status">
                💇 Salon Appointment
              </div>
              <div className="app-grid">
                <div className="app-icon">💇</div>
                <div className="app-icon">💅</div>
                <div className="app-icon">💄</div>
                <div className="app-icon">✨</div>
                <div className="app-icon">🌟</div>
                <div className="app-icon">🌸</div>
                <div className="app-icon">❤️</div>
                <div className="app-icon">💎</div>
              </div>
            </div>
            <div className="screen-glow"></div>
          </div>
        </div>
        
        {/* Salon Tools */}
        <div className="repair-tools">
          <div className="tool">💇</div>
          <div className="tool">💅</div>
          <div className="tool">💄</div>
        </div>
        
        {/* Styling Tools and Sparkles */}
        <div className="soldering-iron"></div>
        <div className="spark"></div>
        <div className="spark"></div>
        <div className="spark"></div>
        <div className="spark"></div>
      </div>
      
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
          {/* Made the card background transparent to view the phone animation behind it */}
          <Card className="bg-white border border-pink-200 rounded-2xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-pink-100 to-purple-100 pb-8 pt-6">
              <div className="flex items-center justify-center mb-4">
                <div className="p-3 rounded-full bg-pink-200">
                  <Search className="h-8 w-8 text-pink-600" />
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
                    <UserCircle className="h-4 w-4" />
                    Full Name
                  </Label>
                  <div className="relative">
                    <Input
                      id="customerName"
                      placeholder="e.g., Jane Doe"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                      className="border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl"
                    />
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-pink-400" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phoneNumber" className="text-pink-700 flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Phone Number
                  </Label>
                  <div className="relative">
                    <Input
                      id="phoneNumber"
                      placeholder="e.g., (555) 123-4567"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                      className="border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl"
                    />
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-pink-400" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="service" className="text-pink-700 flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Service
                  </Label>
                  <div className="relative">
                    <select
                      id="service"
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      required
                      className="w-full border border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl appearance-none"
                    >
                      <option value="">Select a service</option>
                      <option value="haircut">Haircut & Styling</option>
                      <option value="coloring">Hair Coloring</option>
                      <option value="treatment">Hair Treatment</option>
                      <option value="extensions">Hair Extensions</option>
                      <option value="makeup">Makeup Application</option>
                      <option value="mani-pedi">Manicure & Pedicure</option>
                    </select>
                    <Settings className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-pink-400" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="appointmentDate" className="text-pink-700 flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Preferred Date
                  </Label>
                  <div className="relative">
                    <Input
                      id="appointmentDate"
                      type="date"
                      value={appointmentDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      required
                      className="border-pink-200 focus:border-pink-500 focus:ring-pink-500 bg-white text-gray-800 pl-10 py-6 text-lg rounded-xl"
                    />
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-pink-400" />
                  </div>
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
                      <Search className="h-5 w-5" />
                      Book Session
                    </div>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>

          {bookingsData.length > 0 && (
            <div className="mt-10 space-y-6">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-pink-800 mb-2">Your Appointments</h2>
                <p className="text-gray-600">We found {bookingsData.length} appointment(s) matching your information</p>
              </div>
              
              {bookingsData.map((bookingData) => (
                <Card key={bookingData.id} className="bg-white border-2 border-pink-300 rounded-2xl overflow-hidden hover:border-pink-400 transition-all duration-300 shadow-xl">
                  <CardHeader className="bg-gradient-to-r from-pink-50 to-purple-50 pb-6 pt-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <CardTitle className="text-3xl font-bold text-pink-900">Appointment Status</CardTitle>
                        <CardDescription className="text-pink-700 mt-1 text-lg">
                          Customer: {bookingData.customer_name}
                        </CardDescription>
                      </div>
                      <Badge className={`${getStatusColor(bookingData.status)} px-6 py-3 text-xl font-bold rounded-full shadow-lg`}>
                        {bookingData.status.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6 py-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex items-start space-x-4 p-6 bg-pink-50 rounded-xl border border-pink-200">
                        <div className="p-3 rounded-lg bg-pink-100">
                          <Scissors className="h-8 w-8 text-pink-600" />
                        </div>
                        <div>
                          <p className="text-sm text-pink-700 uppercase tracking-wider font-bold">Service</p>
                          <p className="font-bold text-2xl text-pink-900 mt-1">{bookingData.service_type}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-4 p-6 bg-pink-50 rounded-xl border border-pink-200">
                        <div className="p-3 rounded-lg bg-pink-100">
                          <Info className="h-8 w-8 text-pink-600" />
                        </div>
                        <div>
                          <p className="text-sm text-pink-700 uppercase tracking-wider font-bold">Stylist</p>
                          <p className="font-bold text-xl text-pink-900 mt-1">{bookingData.stylist || 'Not assigned'}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-4 p-6 bg-pink-50 rounded-xl border border-pink-200">
                        <div className="p-3 rounded-lg bg-pink-100">
                          <Calendar className="h-8 w-8 text-pink-600" />
                        </div>
                        <div>
                          <p className="text-sm text-pink-700 uppercase tracking-wider font-bold">Appointment Date</p>
                          <p className="font-bold text-2xl text-pink-900 mt-1">
                            {new Date(bookingData.appointment_date).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-4 p-6 bg-pink-50 rounded-xl border border-pink-200">
                        <div className="p-3 rounded-lg bg-pink-100">
                          <Clock className="h-8 w-8 text-pink-600" />
                        </div>
                        <div>
                          <p className="text-sm text-pink-700 uppercase tracking-wider font-bold">Appointment Time</p>
                          <p className="font-bold text-2xl text-pink-900 mt-1">
                            {bookingData.appointment_time}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {bookingData.notes && (
                      <div className="p-6 bg-pink-50 rounded-xl border border-pink-200">
                        <p className="text-sm text-pink-700 uppercase tracking-wider font-bold mb-3">Special Requests</p>
                        <p className="text-pink-900 text-lg">{bookingData.notes}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
              
              <Card className="bg-white border border-pink-200 rounded-2xl overflow-hidden mt-6">
                <CardFooter className="py-6">
                  <Button 
                    variant="outline" 
                    className="w-full border-pink-500 text-pink-700 hover:bg-pink-50 py-6 text-lg rounded-xl"
                    onClick={handleContactSupport}
                  >
                    Contact Salon
                  </Button>
                </CardFooter>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}