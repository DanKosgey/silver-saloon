import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import CustomerBookingForm from '@/components/book/CustomerBookingForm'
import NewBookingForm from '@/components/admin/bookings/NewBookingForm'
import Bookings from '@/components/admin/bookings/Bookings'
import BookingDetails from '@/components/admin/bookings/BookingDetails'
import EditBookingForm from '@/components/admin/bookings/EditBookingForm'
import ServicesManagement from '@/components/admin/services/ServicesManagement'
import StylistsManagement from '@/components/admin/stylists/StylistsManagement'
import BookingCalendar from '@/components/admin/bookings/BookingCalendar'
import { bookingsDb } from '@/lib/db/bookings'
import { servicesDb } from '@/lib/db/services'
import { stylistsDb } from '@/lib/db/stylists'

// Mock Next.js router
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => '/test',
}))

// Mock useAuth hook
vi.mock('@/contexts/auth-context', () => ({
  useAuth: () => ({
    user: { id: 'test-user', email: 'test@example.com' },
    isLoading: false,
    signOut: vi.fn(),
  }),
}))

// Mock use-toast hook
vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}))

// Mock window.location for router tests
const mockWindowLocation = {
  href: 'http://localhost:3000',
  assign: vi.fn(),
  replace: vi.fn(),
}
Object.defineProperty(window, 'location', {
  value: mockWindowLocation,
  writable: true,
})

describe('Salon Booking System', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    vi.clearAllMocks()
  })

  afterEach(() => {
    // Reset any mocked implementations
    vi.resetAllMocks()
  })

  describe('Customer Booking Form', () => {
    it('should render customer booking form with salon services', async () => {
      render(<CustomerBookingForm />)
      
      // Check that the form title is correct
      expect(screen.getByText('Book Your Salon Session')).toBeInTheDocument()
      
      // Check that required fields are present
      expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/Phone Number/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/Service/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/Date/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/Time/i)).toBeInTheDocument()
      
      // Check that the form has a submit button
      expect(screen.getByRole('button', { name: /Book Session/i })).toBeInTheDocument()
    })

    it('should validate required fields', async () => {
      render(<CustomerBookingForm />)
      
      // Submit form without filling required fields
      const submitButton = screen.getByRole('button', { name: /Book Session/i })
      fireEvent.click(submitButton)
      
      // Check that validation error is shown
      await waitFor(() => {
        expect(screen.getByText(/Please fill in all required fields/i)).toBeInTheDocument()
      })
    })
  })

  describe('Admin Booking Management', () => {
    it('should render admin bookings list', async () => {
      // Mock bookingsDb.getAll to return sample data
      vi.spyOn(bookingsDb, 'getAll').mockResolvedValue([
        {
          id: '1',
          customer_name: 'Jane Doe',
          customer_email: 'jane@example.com',
          customer_phone: '123-456-7890',
          service_type: 'Haircut',
          appointment_date: '2023-06-15',
          appointment_time: '10:00',
          status: 'booked',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
      ])
      
      render(<Bookings />)
      
      // Check that the dashboard title is correct
      expect(screen.getByText('Salon Admin Dashboard')).toBeInTheDocument()
      
      // Check that bookings are displayed
      await waitFor(() => {
        expect(screen.getByText('Jane Doe')).toBeInTheDocument()
      })
    })

    it('should render new booking form', () => {
      render(<NewBookingForm />)
      
      // Check that the form title is correct
      expect(screen.getByText('Create New Booking')).toBeInTheDocument()
      
      // Check that required fields are present
      expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/Phone Number/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/Service Type/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/Date/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/Time/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/Status/i)).toBeInTheDocument()
    })
  })

  describe('Service Management', () => {
    it('should render services management interface', async () => {
      // Mock servicesDb.getAll to return sample data
      vi.spyOn(servicesDb, 'getAll').mockResolvedValue([
        {
          id: '1',
          name: 'Haircut & Styling',
          category: 'hair',
          description: 'Professional haircut with washing, drying, and styling',
          duration: 45,
          price: 3500,
          active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
      ])
      
      render(<ServicesManagement />)
      
      // Check that the management title is correct
      expect(screen.getByText('Salon Services')).toBeInTheDocument()
      
      // Check that services are displayed
      await waitFor(() => {
        expect(screen.getByText('Haircut & Styling')).toBeInTheDocument()
      })
    })
  })

  describe('Stylist Management', () => {
    it('should render stylists management interface', async () => {
      // Mock stylistsDb.getAll to return sample data
      vi.spyOn(stylistsDb, 'getAll').mockResolvedValue([
        {
          id: '1',
          name: 'Sarah Johnson',
          email: 'sarah@salonbelle.com',
          phone: '+1 (555) 123-4567',
          specialties: ['haircut', 'coloring'],
          bio: 'Experienced stylist',
          experience: 5,
          rating: 4.8,
          active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
      ])
      
      render(<StylistsManagement />)
      
      // Check that the management title is correct
      expect(screen.getByText('Salon Stylists')).toBeInTheDocument()
      
      // Check that stylists are displayed
      await waitFor(() => {
        expect(screen.getByText('Sarah Johnson')).toBeInTheDocument()
      })
    })
  })

  describe('Booking Calendar', () => {
    it('should render booking calendar view', async () => {
      // Mock bookingsDb.getByDateRange to return sample data
      vi.spyOn(bookingsDb, 'getByDateRange').mockResolvedValue([
        {
          id: '1',
          customer_name: 'Jane Doe',
          customer_email: 'jane@example.com',
          customer_phone: '123-456-7890',
          service_type: 'Haircut',
          appointment_date: new Date().toISOString().split('T')[0],
          appointment_time: '10:00',
          status: 'booked',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
      ])
      
      render(<BookingCalendar />)
      
      // Check that the calendar title is correct
      expect(screen.getByText('Booking Calendar')).toBeInTheDocument()
      
      // Check that navigation buttons are present
      expect(screen.getByRole('button', { name: '' })).toBeInTheDocument() // Previous month
      expect(screen.getByRole('button', { name: '' })).toBeInTheDocument() // Next month
    })
  })
})