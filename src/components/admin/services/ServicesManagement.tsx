"use client"

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { 
  Scissors, 
  Heart, 
  Palette, 
  Flower2, 
  Plus, 
  Edit, 
  Trash2,
  Search
} from "lucide-react"
import { servicesDb, type SalonService } from "@/lib/db/services"

export default function ServicesManagement() {
  const [services, setServices] = useState<SalonService[]>([])
  const [filteredServices, setFilteredServices] = useState<SalonService[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  // Form state
  const [isEditing, setIsEditing] = useState(false)
  const [currentService, setCurrentService] = useState<Partial<SalonService> | null>(null)

  useEffect(() => {
    fetchServices()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [services, searchTerm, categoryFilter])

  const fetchServices = async () => {
    try {
      setIsLoading(true)
      const data = await servicesDb.getAll()
      setServices(data)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch services",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const applyFilters = () => {
    let result = [...services]
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(service => 
        service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    // Apply category filter
    if (categoryFilter !== 'all') {
      result = result.filter(service => service.category === categoryFilter)
    }
    
    setFilteredServices(result)
  }

  const handleCreateService = () => {
    setIsEditing(true)
    setCurrentService({
      name: '',
      category: 'hair',
      description: '',
      duration: 30,
      price: 0,
      active: true
    })
  }

  const handleEditService = (service: SalonService) => {
    setIsEditing(true)
    setCurrentService(service)
  }

  const handleDeleteService = (serviceId: string) => {
    if (!confirm("Are you sure you want to delete this service?")) return
    
    // In a real implementation, this would call an API to delete the service
    toast({
      title: "Service Deleted",
      description: "Service has been removed from the system",
    })
    
    // Refresh the service list
    fetchServices()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!currentService) return
    
    // Validation
    if (!currentService.name || !currentService.description || currentService.duration! <= 0 || currentService.price! < 0) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields with valid values",
        variant: "destructive",
      })
      return
    }
    
    // In a real implementation, this would call an API to create/update the service
    toast({
      title: isEditing ? "Service Updated" : "Service Created",
      description: `Service "${currentService.name}" has been ${isEditing ? 'updated' : 'created'} successfully`,
    })
    
    // Reset form and refresh service list
    setIsEditing(false)
    setCurrentService(null)
    fetchServices()
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'hair': return <Scissors className="h-4 w-4" />
      case 'nails': return <Heart className="h-4 w-4" />
      case 'makeup': return <Palette className="h-4 w-4" />
      case 'spa': return <Flower2 className="h-4 w-4" />
      default: return <Scissors className="h-4 w-4" />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'hair': return 'bg-pink-100 text-pink-800'
      case 'nails': return 'bg-rose-100 text-rose-800'
      case 'makeup': return 'bg-purple-100 text-purple-800'
      case 'spa': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (isEditing && currentService) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
        <div className="max-w-4xl mx-auto p-6">
          <Button 
            variant="outline" 
            className="mb-6"
            onClick={() => {
              setIsEditing(false)
              setCurrentService(null)
            }}
          >
            ← Back to Services
          </Button>
          
          <Card className="bg-white rounded-xl shadow-lg">
            <CardHeader>
              <CardTitle className="text-purple-900">
                {currentService.id ? "Edit Service" : "Create New Service"}
              </CardTitle>
              <CardDescription>
                {currentService.id ? "Update service details" : "Add a new salon service"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Service Name *</Label>
                    <Input
                      id="name"
                      value={currentService.name || ''}
                      onChange={(e) => setCurrentService({...currentService, name: e.target.value})}
                      placeholder="e.g., Haircut & Styling"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select 
                      value={currentService.category || 'hair'} 
                      onValueChange={(value) => setCurrentService({...currentService, category: value as any})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hair">Hair Services</SelectItem>
                        <SelectItem value="nails">Nail Services</SelectItem>
                        <SelectItem value="makeup">Makeup Services</SelectItem>
                        <SelectItem value="spa">Spa Treatments</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (minutes) *</Label>
                    <Input
                      id="duration"
                      type="number"
                      min="15"
                      step="15"
                      value={currentService.duration || 30}
                      onChange={(e) => setCurrentService({...currentService, duration: parseInt(e.target.value) || 0})}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="price">Price (KSh) *</Label>
                    <Input
                      id="price"
                      type="number"
                      min="0"
                      step="100"
                      value={(currentService.price || 0) / 100}
                      onChange={(e) => setCurrentService({...currentService, price: parseInt(e.target.value) * 100 || 0})}
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={currentService.description || ''}
                    onChange={(e) => setCurrentService({...currentService, description: e.target.value})}
                    placeholder="Describe the service..."
                    rows={4}
                    required
                  />
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="active"
                    checked={currentService.active !== false}
                    onChange={(e) => setCurrentService({...currentService, active: e.target.checked})}
                    className="h-4 w-4 text-purple-600 rounded"
                  />
                  <Label htmlFor="active">Service is active</Label>
                </div>
                
                <div className="flex justify-end space-x-4">
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => {
                      setIsEditing(false)
                      setCurrentService(null)
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
                    {currentService.id ? "Update Service" : "Create Service"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-4xl font-bold text-purple-900 mb-2">Salon Services</h1>
              <p className="text-gray-600">Manage your salon services and pricing</p>
            </div>
            <Button 
              className="bg-purple-600 hover:bg-purple-700"
              onClick={handleCreateService}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Service
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="search" className="flex items-center gap-2 text-gray-700 font-semibold mb-2">
                <Search size={18} />
                Search Services
              </Label>
              <Input
                id="search"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name or description..."
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
              />
            </div>

            <div>
              <Label htmlFor="category" className="flex items-center gap-2 text-gray-700 font-semibold mb-2">
                <Scissors size={18} />
                Category
              </Label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="hair">Hair Services</SelectItem>
                  <SelectItem value="nails">Nail Services</SelectItem>
                  <SelectItem value="makeup">Makeup Services</SelectItem>
                  <SelectItem value="spa">Spa Treatments</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Services List */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-purple-900">
              All Services ({filteredServices.length})
            </h2>
          </div>

          {isLoading ? (
            <div className="p-12 text-center text-gray-500">
              <p className="text-lg">Loading services...</p>
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <p className="text-lg">No services found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Service</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredServices.map((service) => (
                  <TableRow key={service.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{service.name}</div>
                        <div className="text-sm text-gray-500 mt-1">{service.description}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${getCategoryColor(service.category)}`}>
                        {getCategoryIcon(service.category)}
                        {service.category.charAt(0).toUpperCase() + service.category.slice(1)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{service.duration} min</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-lg">KSh {(service.price / 100).toFixed(2)}</div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleEditService(service)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDeleteService(service.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </div>
  )
}