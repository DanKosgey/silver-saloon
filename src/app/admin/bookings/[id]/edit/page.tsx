import EditBookingForm from "@/components/admin/bookings/EditBookingForm"
import { notFound } from "next/navigation"

export default function EditBookingPage({ params }: { params: { id: string } }) {
  if (!params.id) {
    notFound()
  }

  return <EditBookingForm bookingId={params.id} />
}