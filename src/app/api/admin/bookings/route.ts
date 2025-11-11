import { NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/server/supabase/server'
import { cookies } from 'next/headers'

// GET /api/admin/bookings - Get all bookings
export async function GET() {
  try {
    const supabase = getSupabaseServerClient()
    
    if (!supabase) {
      return NextResponse.json(
        { error: 'Failed to initialize Supabase client' },
        { status: 500 }
      )
    }
    
    // Fetch all bookings
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .is('deleted_at', null)
      .order('appointment_date', { ascending: false })
      .order('appointment_time', { ascending: false })
    
    if (error) {
      throw new Error(error.message)
    }
    
    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Error fetching bookings:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch bookings' },
      { status: 500 }
    )
  }
}