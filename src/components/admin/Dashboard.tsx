"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Calendar, 
  Users, 
  Scissors, 
  TrendingUp, 
  DollarSign, 
  Clock, 
  CheckCircle,
  BarChart3,
  Package,
  User
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import { bookingsDb } from "@/lib/db/bookings"
import { servicesDb } from "@/lib/db/services"
import { stylistsDb } from "@/lib/db/stylists"

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalBookings: 0,
    upcomingBookings: 0,
    completedBookings: 0,
    totalRevenue: 0,
    activeServices: 0,
    activeStylists: 0
  })
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      setIsLoading(true)
      
      // Fetch all data in parallel
      const [bookings, services, stylists] = await Promise.all([
        bookingsDb.getAll(),
        servicesDb.getAll(),
        stylistsDb.getAll()
      ])
      
      // Calculate stats
      const totalBookings = bookings.length
      const upcomingBookings = bookings.filter(b => {
        const today = new Date()
        const appointmentDate = new Date(b.appointment_date)
        return appointmentDate >= today && b.status !== 'completed' && b.status !== 'cancelled'
      }).length
      const completedBookings = bookings.filter(b => b.status === 'completed').length
      
      // Calculate total revenue (simplified)
      let totalRevenue = 0
      for (const booking of bookings.filter(b => b.status === 'completed')) {
        // In a real implementation, you would look up the service price
        // For now, we'll use a placeholder value
        totalRevenue += 5000 // KSh 50.00 per completed booking
      }
      
      const activeServices = services.length
      const activeStylists = stylists.length
      
      setStats({
        totalBookings,
        upcomingBookings,
        completedBookings,
        totalRevenue,
        activeServices,
        activeStylists
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch dashboard statistics",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Quick action items
  const quickActions = [
    { title: "New Booking", icon: Calendar, href: "/admin/bookings/new", color: "bg-purple-500" },
    { title: "View Bookings", icon: Calendar, href: "/admin/bookings", color: "bg-blue-500" },
    { title: "Manage Services", icon: Scissors, href: "/admin/services", color: "bg-pink-500" },
    { title: "Manage Stylists", icon: User, href: "/admin/stylists", color: "bg-rose-500" },
  ]

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Salon Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/admin/bookings/new">Create Booking</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/bookings">View All Bookings</Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-purple-800">Total Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900">{stats.totalBookings}</div>
            <p className="text-xs text-purple-700">All time bookings</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-blue-800">Upcoming Appointments</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{stats.upcomingBookings}</div>
            <p className="text-xs text-blue-700">Scheduled for today & tomorrow</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-green-800">Completed Bookings</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{stats.completedBookings}</div>
            <p className="text-xs text-green-700">This month</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-amber-800">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-900">KSh {stats.totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-amber-700">All time revenue</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-pink-50 to-rose-50 border-pink-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-pink-800">Active Services</CardTitle>
            <Scissors className="h-4 w-4 text-pink-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-pink-900">{stats.activeServices}</div>
            <p className="text-xs text-pink-700">Available services</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-rose-50 to-red-50 border-rose-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-rose-800">Active Stylists</CardTitle>
            <User className="h-4 w-4 text-rose-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-rose-900">{stats.activeStylists}</div>
            <p className="text-xs text-rose-700">Team members</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action) => {
          const Icon = action.icon
          return (
            <Button 
              key={action.title} 
              asChild 
              className={`${action.color} hover:opacity-90 text-white`}
              size="lg"
            >
              <Link href={action.href}>
                <Icon className="mr-2 h-5 w-5" />
                {action.title}
              </Link>
            </Button>
          )
        })}
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Recent Activity
          </CardTitle>
          <CardDescription>Latest bookings and updates</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>Recent activity will appear here</p>
            <p className="text-sm mt-2">No recent bookings to display</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
