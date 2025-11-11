import { NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/server/supabase/server'

// POST /api/admin/bookings/create - Create a new booking
export async function POST(request: Request) {
  try {
    const supabase = getSupabaseServerClient()
    
    if (!supabase) {
      return NextResponse.json(
        { error: 'Failed to initialize Supabase client' },
        { status: 500 }
      )
    }
    
    const body = await request.json()
    
    // Validate required fields
    if (!body.customer_name || !body.customer_phone || !body.service_type || 
        !body.appointment_date || !body.appointment_time) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    // Set default status if not provided
    const bookingData = {
      ...body,
      status: body.status || 'booked'
    }
    
    const { data, error } = await supabase
      .from('bookings')
      .insert(bookingData)
      .select()
      .single()
    
    if (error) {
      throw new Error(error.message)
    }
    
    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Error creating booking:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create booking' },
      { status: 500 }
    )
  }
}