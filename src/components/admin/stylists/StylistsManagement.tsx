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
  User, 
  Star, 
  Phone, 
  Mail, 
  Plus, 
  Edit, 
  Trash2,
  Search
} from "lucide-react"
import { stylistsDb, type Stylist } from "@/lib/db/stylists"

export default function StylistsManagement() {
  const [stylists, setStylists] = useState<Stylist[]>([])
  const [filteredStylists, setFilteredStylists] = useState<Stylist[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('all')
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  // Form state
  const [isEditing, setIsEditing] = useState(false)
  const [currentStylist, setCurrentStylist] = useState<Partial<Stylist> | null>(null)

  // Available specialties
  const specialties = [
    'haircut', 'coloring', 'treatment', 'extensions', 
    'nails', 'manicure', 'pedicure', 'makeup', 
    'spa', 'massage', 'beard styling'
  ]

  useEffect(() => {
    fetchStylists()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [stylists, searchTerm, specialtyFilter])

  const fetchStylists = async () => {
    try {
      setIsLoading(true)
      const data = await stylistsDb.getAll()
      setStylists(data)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch stylists",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const applyFilters = () => {
    let result = [...stylists]
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(stylist => 
        stylist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stylist.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stylist.specialties.some(spec => spec.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }
    
    // Apply specialty filter
    if (specialtyFilter !== 'all') {
      result = result.filter(stylist => stylist.specialties.includes(specialtyFilter))
    }
    
    setFilteredStylists(result)
  }

  const handleCreateStylist = () => {
    setIsEditing(true)
    setCurrentStylist({
      name: '',
      email: '',
      phone: '',
      specialties: [],
      bio: '',
      experience: 0,
      rating: 0,
      active: true
    })
  }

  const handleEditStylist = (stylist: Stylist) => {
    setIsEditing(true)
    setCurrentStylist(stylist)
  }

  const handleDeleteStylist = (stylistId: string) => {
    if (!confirm("Are you sure you want to delete this stylist?")) return
    
    // In a real implementation, this would call an API to delete the stylist
    toast({
      title: "Stylist Deleted",
      description: "Stylist has been removed from the system",
    })
    
    // Refresh the stylist list
    fetchStylists()
  }

  const handleSpecialtyChange = (specialty: string, checked: boolean) => {
    if (!currentStylist) return
    
    const currentSpecialties = currentStylist.specialties || []
    
    if (checked) {
      setCurrentStylist({
        ...currentStylist,
        specialties: [...currentSpecialties, specialty]
      })
    } else {
      setCurrentStylist({
        ...currentStylist,
        specialties: currentSpecialties.filter(spec => spec !== specialty)
      })
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!currentStylist) return
    
    // Validation
    if (!currentStylist.name || !currentStylist.email || !currentStylist.phone) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(currentStylist.email)) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid email address",
        variant: "destructive",
      })
      return
    }
    
    // Experience validation
    if (currentStylist.experience! < 0) {
      toast({
        title: "Validation Error",
        description: "Experience must be a positive number",
        variant: "destructive",
      })
      return
    }
    
    // Rating validation
    if (currentStylist.rating! < 0 || currentStylist.rating! > 5) {
      toast({
        title: "Validation Error",
        description: "Rating must be between 0 and 5",
        variant: "destructive",
      })
      return
    }
    
    // In a real implementation, this would call an API to create/update the stylist
    toast({
      title: isEditing ? "Stylist Updated" : "Stylist Created",
      description: `Stylist "${currentStylist.name}" has been ${isEditing ? 'updated' : 'created'} successfully`,
    })
    
    // Reset form and refresh stylist list
    setIsEditing(false)
    setCurrentStylist(null)
    fetchStylists()
  }

  if (isEditing && currentStylist) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
        <div className="max-w-4xl mx-auto p-6">
          <Button 
            variant="outline" 
            className="mb-6"
            onClick={() => {
              setIsEditing(false)
              setCurrentStylist(null)
            }}
          >
            ← Back to Stylists
          </Button>
          
          <Card className="bg-white rounded-xl shadow-lg">
            <CardHeader>
              <CardTitle className="text-purple-900">
                {currentStylist.id ? "Edit Stylist" : "Create New Stylist"}
              </CardTitle>
              <CardDescription>
                {currentStylist.id ? "Update stylist details" : "Add a new salon stylist"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      value={currentStylist.name || ''}
                      onChange={(e) => setCurrentStylist({...currentStylist, name: e.target.value})}
                      placeholder="e.g., Sarah Johnson"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={currentStylist.email || ''}
                      onChange={(e) => setCurrentStylist({...currentStylist, email: e.target.value})}
                      placeholder="e.g., sarah@salonbelle.com"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      value={currentStylist.phone || ''}
                      onChange={(e) => setCurrentStylist({...currentStylist, phone: e.target.value})}
                      placeholder="e.g., +1 (555) 123-4567"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="experience">Years of Experience</Label>
                    <Input
                      id="experience"
                      type="number"
                      min="0"
                      value={currentStylist.experience || 0}
                      onChange={(e) => setCurrentStylist({...currentStylist, experience: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="rating">Rating (0-5)</Label>
                    <Input
                      id="rating"
                      type="number"
                      min="0"
                      max="5"
                      step="0.1"
                      value={currentStylist.rating || 0}
                      onChange={(e) => setCurrentStylist({...currentStylist, rating: parseFloat(e.target.value) || 0})}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label>Specialties</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {specialties.map((specialty) => (
                      <div key={specialty} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={`specialty-${specialty}`}
                          checked={currentStylist.specialties?.includes(specialty) || false}
                          onChange={(e) => handleSpecialtyChange(specialty, e.target.checked)}
                          className="h-4 w-4 text-purple-600 rounded"
                        />
                        <Label htmlFor={`specialty-${specialty}`} className="capitalize">
                          {specialty}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={currentStylist.bio || ''}
                    onChange={(e) => setCurrentStylist({...currentStylist, bio: e.target.value})}
                    placeholder="Describe the stylist's experience and expertise..."
                    rows={4}
                  />
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="active"
                    checked={currentStylist.active !== false}
                    onChange={(e) => setCurrentStylist({...currentStylist, active: e.target.checked})}
                    className="h-4 w-4 text-purple-600 rounded"
                  />
                  <Label htmlFor="active">Stylist is active</Label>
                </div>
                
                <div className="flex justify-end space-x-4">
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => {
                      setIsEditing(false)
                      setCurrentStylist(null)
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
                    {currentStylist.id ? "Update Stylist" : "Create Stylist"}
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
              <h1 className="text-4xl font-bold text-purple-900 mb-2">Salon Stylists</h1>
              <p className="text-gray-600">Manage your salon stylists and their specialties</p>
            </div>
            <Button 
              className="bg-purple-600 hover:bg-purple-700"
              onClick={handleCreateStylist}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Stylist
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="search" className="flex items-center gap-2 text-gray-700 font-semibold mb-2">
                <Search size={18} />
                Search Stylists
              </Label>
              <Input
                id="search"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, email, or specialty..."
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
              />
            </div>

            <div>
              <Label htmlFor="specialty" className="flex items-center gap-2 text-gray-700 font-semibold mb-2">
                <User size={18} />
                Specialty
              </Label>
              <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
                <SelectTrigger className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none">
                  <SelectValue placeholder="All Specialties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Specialties</SelectItem>
                  {specialties.map((specialty) => (
                    <SelectItem key={specialty} value={specialty}>
                      {specialty.charAt(0).toUpperCase() + specialty.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Stylists List */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-purple-900">
              All Stylists ({filteredStylists.length})
            </h2>
          </div>

          {isLoading ? (
            <div className="p-12 text-center text-gray-500">
              <p className="text-lg">Loading stylists...</p>
            </div>
          ) : filteredStylists.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <p className="text-lg">No stylists found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Stylist</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Specialties</TableHead>
                  <TableHead>Experience</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStylists.map((stylist) => (
                  <TableRow key={stylist.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{stylist.name}</div>
                        <div className="text-sm text-gray-500 mt-1">{stylist.bio.substring(0, 60)}...</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-gray-500" />
                          <span className="text-sm">{stylist.email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-gray-500" />
                          <span className="text-sm">{stylist.phone}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {stylist.specialties.slice(0, 3).map((specialty, index) => (
                          <span 
                            key={index} 
                            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800"
                          >
                            {specialty}
                          </span>
                        ))}
                        {stylist.specialties.length > 3 && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            +{stylist.specialties.length - 3}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{stylist.experience} years</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="font-medium">{stylist.rating.toFixed(1)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleEditStylist(stylist)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDeleteStylist(stylist.id)}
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