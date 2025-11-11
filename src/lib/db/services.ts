// Salon service management

export interface SalonService {
  id: string;
  name: string;
  category: 'hair' | 'nails' | 'makeup' | 'spa' | 'other';
  description: string;
  duration: number; // in minutes
  price: number; // in cents or smallest currency unit
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  active: boolean;
}

// Mock data for salon services
export const salonServices: SalonService[] = [
  {
    id: '1',
    name: 'Haircut & Styling',
    category: 'hair',
    description: 'Professional haircut with washing, drying, and styling',
    duration: 45,
    price: 3500, // $35.00
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Hair Coloring',
    category: 'hair',
    description: 'Full hair coloring service with consultation and aftercare',
    duration: 120,
    price: 8500, // $85.00
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '3',
    name: 'Hair Treatment',
    category: 'hair',
    description: 'Deep conditioning treatment for damaged or dry hair',
    duration: 60,
    price: 5500, // $55.00
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '4',
    name: 'Manicure',
    category: 'nails',
    description: 'Classic manicure with nail shaping, cuticle care, and polish',
    duration: 30,
    price: 2500, // $25.00
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '5',
    name: 'Pedicure',
    category: 'nails',
    description: 'Relaxing pedicure with exfoliation, massage, and polish',
    duration: 45,
    price: 3500, // $35.00
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '6',
    name: 'Makeup Application',
    category: 'makeup',
    description: 'Professional makeup application for special occasions',
    duration: 60,
    price: 6500, // $65.00
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '7',
    name: 'Facial Treatment',
    category: 'spa',
    description: 'Deep cleansing facial with mask and massage',
    duration: 60,
    price: 7500, // $75.00
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

// Service categories
export const serviceCategories: ServiceCategory[] = [
  {
    id: 'hair',
    name: 'Hair Services',
    description: 'Haircuts, coloring, and treatments',
    icon: 'scissors',
    active: true
  },
  {
    id: 'nails',
    name: 'Nail Services',
    description: 'Manicures and pedicures',
    icon: 'heart',
    active: true
  },
  {
    id: 'makeup',
    name: 'Makeup Services',
    description: 'Professional makeup application',
    icon: 'palette',
    active: true
  },
  {
    id: 'spa',
    name: 'Spa Treatments',
    description: 'Relaxing treatments and therapies',
    icon: 'spa',
    active: true
  }
];

// Service management functions
export const servicesDb = {
  // Get all services
  async getAll() {
    return salonServices.filter(service => service.active);
  },
  
  // Get service by ID
  async getById(id: string) {
    return salonServices.find(service => service.id === id && service.active);
  },
  
  // Get services by category
  async getByCategory(category: string) {
    return salonServices.filter(service => 
      service.category === category && service.active
    );
  },
  
  // Get all categories
  async getCategories() {
    return serviceCategories.filter(category => category.active);
  },
  
  // Search services
  async search(query: string) {
    const lowerQuery = query.toLowerCase();
    return salonServices.filter(service => 
      service.active && (
        service.name.toLowerCase().includes(lowerQuery) ||
        service.description.toLowerCase().includes(lowerQuery) ||
        service.category.toLowerCase().includes(lowerQuery)
      )
    );
  }
};