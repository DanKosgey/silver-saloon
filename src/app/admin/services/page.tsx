import ServicesManagement from "@/components/admin/services/ServicesManagement"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Salon Services Management",
  description: "Manage salon services and pricing",
}

export default function ServicesManagementPage() {
  return <ServicesManagement />
}