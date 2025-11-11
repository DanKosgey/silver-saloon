import BookingDetails from "@/components/admin/bookings/BookingDetails"
import { notFound } from "next/navigation"

export default function BookingDetailsPage({ params }: { params: { id: string } }) {
  if (!params.id) {
    notFound()
  }

  return <BookingDetails bookingId={params.id} />
}