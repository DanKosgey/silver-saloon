import { NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/server/supabase/server'

// DELETE /api/admin/bookings/[id]/delete - Delete a booking (soft delete)
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getSupabaseServerClient()
    
    if (!supabase) {
      return NextResponse.json(
        { error: 'Failed to initialize Supabase client' },
        { status: 500 }
      )
    }
    
    // Soft delete by setting deleted_at timestamp
    const { error } = await supabase
      .from('bookings')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', params.id)
    
    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Booking not found' },
          { status: 404 }
        )
      }
      throw new Error(error.message)
    }
    
    return NextResponse.json({ message: 'Booking deleted successfully' })
  } catch (error: any) {
    console.error('Error deleting booking:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to delete booking' },
      { status: 500 }
    )
  }
}