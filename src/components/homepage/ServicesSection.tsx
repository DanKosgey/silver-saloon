"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Scissors, ShoppingBag, Heart, Sparkles, Brush, Palette, Droplets } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useFeatureToggle } from "@/hooks/use-feature-toggle";

// Predefined positions to avoid hydration issues
const FLOATING_ELEMENTS = [
  { top: "15%", left: "10%", size: "20px" },
  { top: "70%", left: "85%", size: "25px" },
  { top: "40%", left: "75%", size: "15px" },
  { top: "80%", left: "20%", size: "30px" },
  { top: "25%", left: "30%", size: "18px" },
  { top: "60%", left: "65%", size: "22px" },
  { top: "35%", left: "15%", size: "28px" },
  { top: "75%", left: "80%", size: "16px" },
  { top: "20%", left: "70%", size: "24px" },
  { top: "55%", left: "25%", size: "19px" },
  { top: "45%", left: "60%", size: "26px" },
  { top: "65%", left: "40%", size: "21px" },
];

const ServicesSection = () => {
  const [mounted, setMounted] = useState(false);
  const { enableShop, enableSecondHandProducts, enableTracking, loading: featureLoading } = useFeatureToggle();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filter services based on feature toggles - salon-themed services
  const services = [
    enableShop && { 
      icon: ShoppingBag, 
      title: "Hair Products", 
      description: "Premium hair care products and accessories for all hair types",
      devices: [Droplets, Brush, Palette]
    },
    enableTracking && { 
      icon: Scissors, 
      title: "Hair Services", 
      description: "Expert haircuts, styling, and coloring services",
      devices: [Scissors, Brush, Sparkles]
    },
    enableSecondHandProducts && { 
      icon: Heart, 
      title: "Beauty Treatments", 
      description: "Facials, manicures, and other beauty services in our salon",
      devices: [Sparkles, Heart, Palette]
    }
  ].filter(Boolean) as { icon: any; title: string; description: string; devices: any[] }[];

  // Don't render if still loading feature toggle or if no services are enabled
  if (featureLoading || !isClient || services.length === 0) {
    return (
      <section className="py-20 relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="h-16 mb-16"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[...Array(services.length || 3)].map((_, i) => (
              <div key={i} className="h-80"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!mounted) {
    return (
      <section className="py-20 relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="h-16 mb-16"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[...Array(services.length)].map((_, i) => (
              <div key={i} className="h-80"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 relative overflow-hidden">
      {/* Animated background with salon theme */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-50 to-purple-50" />
        
        {/* Floating elements with salon-themed colors */}
        {FLOATING_ELEMENTS.map((element, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-pink-200/30"
            style={{
              top: element.top,
              left: element.left,
              width: element.size,
              height: element.size,
            }}
            animate={{
              y: [0, i % 2 === 0 ? -20 : 20, 0],
              x: [0, i % 2 === 0 ? 20 : -20, 0],
              scale: [1, i % 3 === 0 ? 1.4 : 0.7, 1],
              rotate: [0, 360],
            }}
            transition={{
              duration: 15 + i,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <motion.h2 
            className="text-4xl font-bold mb-4 text-rose-800"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            Quick Links
          </motion.h2>
          <motion.p 
            className="text-xl text-rose-600 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Navigate to key sections
          </motion.p>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ 
                duration: 0.6,
                delay: index * 0.2,
                ease: "easeOut"
              }}
              whileHover={{ 
                y: -15,
                transition: { duration: 0.3, ease: "easeOut" }
              }}
              className="h-full"
            >
              <Card className="h-full border-0 shadow-xl hover:shadow-2xl transition-all duration-300 bg-gradient-to-br from-white to-pink-50 backdrop-blur-sm border border-pink-100">
                <CardHeader className="text-center">
                  <motion.div 
                    className="mx-auto mb-6"
                    whileHover={{ 
                      rotate: [0, 15],
                      scale: 1.15,
                    }}
                    transition={{ 
                      type: "spring", 
                      stiffness: 300,
                      duration: 0.5
                    }}
                  >
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-pink-100">
                      <service.icon className="h-10 w-10 text-pink-600" />
                    </div>
                  </motion.div>
                  <CardTitle className="text-2xl mb-3 text-rose-800">{service.title}</CardTitle>
                  <CardDescription className="text-base mt-2 text-rose-600">
                    {service.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center">
                  <div className="flex gap-3 mb-6">
                    {service.devices.map((DeviceIcon, idx) => (
                      <motion.div
                        key={idx}
                        whileHover={{ scale: 1.2, rotate: 10 }}
                        transition={{ type: "spring", stiffness: 400 }}
                      >
                        <DeviceIcon className="h-6 w-6 text-pink-500" />
                      </motion.div>
                    ))}
                  </div>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button variant="outline" className="border-pink-500 text-pink-600 hover:bg-pink-50">
                      Learn More
                    </Button>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export { ServicesSection };