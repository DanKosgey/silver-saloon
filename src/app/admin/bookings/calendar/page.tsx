import BookingCalendar from "@/components/admin/bookings/BookingCalendar"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Booking Calendar",
  description: "View and manage salon appointments in calendar format",
}

export default function BookingCalendarPage() {
  return <BookingCalendar />
}