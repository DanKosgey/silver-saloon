import StylistsManagement from "@/components/admin/stylists/StylistsManagement"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Salon Stylists Management",
  description: "Manage salon stylists and their specialties",
}

export default function StylistsManagementPage() {
  return <StylistsManagement />
}