import NewBookingForm from "@/components/admin/bookings/NewBookingForm"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Create New Booking",
  description: "Create a new salon appointment",
}

export default function NewBookingPage() {
  return <NewBookingForm />
}