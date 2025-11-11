// Stylist management

export interface Stylist {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialties: string[]; // e.g., ['haircut', 'coloring', 'treatment']
  bio: string;
  experience: number; // years of experience
  rating: number; // 0-5
  active: boolean;
  created_at: string;
  updated_at: string;
}

// Mock data for stylists
export const stylists: Stylist[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah@salonbelle.com',
    phone: '+1 (555) 123-4567',
    specialties: ['haircut', 'coloring', 'treatment'],
    bio: 'Sarah has over 10 years of experience in hair styling and coloring. She specializes in creating personalized looks that enhance each client\'s natural beauty.',
    experience: 10,
    rating: 4.9,
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Michael Chen',
    email: 'michael@salonbelle.com',
    phone: '+1 (555) 234-5678',
    specialties: ['haircut', 'beard styling'],
    bio: 'Michael is our master barber with expertise in modern men\'s grooming. He stays updated with the latest trends and techniques.',
    experience: 8,
    rating: 4.8,
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '3',
    name: 'Emma Rodriguez',
    email: 'emma@salonbelle.com',
    phone: '+1 (555) 345-6789',
    specialties: ['nails', 'makeup'],
    bio: 'Emma brings creativity and precision to nail art and makeup application. Her attention to detail ensures every client leaves feeling confident.',
    experience: 6,
    rating: 4.9,
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '4',
    name: 'David Wilson',
    email: 'david@salonbelle.com',
    phone: '+1 (555) 456-7890',
    specialties: ['spa', 'massage'],
    bio: 'David specializes in relaxation therapies and spa treatments. His calming presence and skilled hands help clients unwind and rejuvenate.',
    experience: 12,
    rating: 5.0,
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '5',
    name: 'Olivia Parker',
    email: 'olivia@salonbelle.com',
    phone: '+1 (555) 567-8901',
    specialties: ['haircut', 'extensions', 'coloring'],
    bio: 'Olivia is known for her innovative hair extension techniques and color artistry. She loves helping clients achieve their dream hair.',
    experience: 7,
    rating: 4.7,
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

// Stylist management functions
export const stylistsDb = {
  // Get all stylists
  async getAll() {
    return stylists.filter(stylist => stylist.active);
  },
  
  // Get stylist by ID
  async getById(id: string) {
    return stylists.find(stylist => stylist.id === id && stylist.active);
  },
  
  // Get stylists by specialty
  async getBySpecialty(specialty: string) {
    return stylists.filter(stylist => 
      stylist.active && stylist.specialties.includes(specialty)
    );
  },
  
  // Search stylists
  async search(query: string) {
    const lowerQuery = query.toLowerCase();
    return stylists.filter(stylist => 
      stylist.active && (
        stylist.name.toLowerCase().includes(lowerQuery) ||
        stylist.specialties.some(spec => spec.toLowerCase().includes(lowerQuery))
      )
    );
  },
  
  // Get available stylists for a specific date/time
  async getAvailable(date: string, time: string, serviceType?: string) {
    // In a real implementation, this would check stylist schedules
    // For now, we'll return all active stylists
    const availableStylists = stylists.filter(stylist => stylist.active);
    
    // If service type is specified, filter by specialty
    if (serviceType) {
      return availableStylists.filter(stylist => 
        stylist.specialties.some(spec => 
          serviceType.toLowerCase().includes(spec) || spec.includes(serviceType.toLowerCase())
        )
      );
    }
    
    return availableStylists;
  }
};