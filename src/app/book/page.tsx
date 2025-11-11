'use client'

import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import CustomerBookingForm from "@/components/book/CustomerBookingForm"

export default function BookSessionPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <CustomerBookingForm />
      </main>
      <Footer />
    </div>
  )
}