"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion } from "framer-motion";
import { Database } from "../../../types/database.types";
import { Heart, Sparkles } from "lucide-react";
import { useSecondHandProducts } from "@/hooks/use-secondhand-products";
import { useFeatureToggle } from "@/hooks/use-feature-toggle";
import { useEffect, useState } from "react";

type Product = Database['public']['Tables']['second_hand_products']['Row'];

export function SecondHandProductsSection() {
  const { data: secondHandProducts = [], isLoading, error } = useSecondHandProducts();
  const { enableSecondHandProducts, loading: featureLoading } = useFeatureToggle();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Don't render if feature is disabled or still loading feature toggle
  if (featureLoading || !isClient || !enableSecondHandProducts) {
    return null;
  }

  if (isLoading) {
    return (
      <section className="py-16 relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 bg-pink-200 rounded-full animate-pulse" />
              <div>
                <div className="h-8 w-48 bg-pink-200 rounded animate-pulse" />
                <div className="h-4 w-64 bg-pink-100 rounded mt-2 animate-pulse" />
              </div>
            </div>
            <div className="h-10 w-48 bg-pink-200 rounded animate-pulse" />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="h-80 bg-pink-100 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center py-8">
            <p className="text-rose-600">Failed to load salon accessories</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 relative overflow-hidden">
      {/* Animated background elements with salon theme */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-10 left-10 w-64 h-64 rounded-full bg-pink-200/20 blur-3xl"
          animate={{
            x: [0, 50, 0],
            y: [0, -30, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-10 right-10 w-64 h-64 rounded-full bg-rose-200/20 blur-3xl"
          animate={{
            x: [0, -50, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
        />
        {/* Additional floating elements for more liveliness */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`float-${i}`}
            className="absolute w-4 h-4 rounded-full bg-rose-400"
            style={{
              top: `${20 + i * 30}%`,
              left: `${10 + i * 20}%`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.5, 1, 0.5],
              scale: [1, 1.2, 1],
              rotate: [0, 360],
            }}
            transition={{
              duration: 3 + i,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div 
          className="flex justify-between items-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ 
                rotate: [0, 15],
              }}
              transition={{ 
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <Sparkles className="h-8 w-8 text-pink-600" />
            </motion.div>
            <div>
              <motion.h2 
                className="text-3xl font-bold relative inline-block"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <span className="relative z-10 bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-rose-600">
                  Salon Accessories
                </span>
                {/* Animated underline */}
                <motion.div
                  className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-pink-300/50 to-rose-300/20 rounded-full"
                  initial={{ width: 0 }}
                  whileInView={{ width: "100%" }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: 0.3 }}
                />
                {/* Animated sparkle on the title */}
                <motion.div
                  className="absolute -top-2 -right-2 w-3 h-3 bg-rose-400 rounded-full"
                  animate={{
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              </motion.h2>
              <motion.p 
                className="text-rose-600 mt-2"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                Quality salon tools and accessories at affordable prices
              </motion.p>
            </div>
          </div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Link href="/marketplace">
              <Button 
                variant="outline" 
                className="border-pink-500 text-pink-600 hover:bg-pink-50 relative overflow-hidden group"
              >
                <span className="relative z-10 flex items-center gap-2">
                  View All Accessories
                  <motion.span
                    animate={{ 
                      x: [0, 5],
                    }}
                    transition={{ 
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    →
                  </motion.span>
                </span>
                {/* Animated background on hover */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-pink-200/30 to-rose-200/20"
                  initial={{ x: "-100%" }}
                  whileHover={{ x: "100%" }}
                  transition={{ duration: 0.5 }}
                />
              </Button>
            </Link>
          </motion.div>
        </motion.div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {secondHandProducts.slice(0, 4).map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ 
                duration: 0.6,
                delay: index * 0.1,
                ease: "easeOut"
              }}
              whileHover={{ 
                y: -15,
                transition: { duration: 0.3 }
              }}
              className="h-full relative"
            >
              {/* Product card */}
              <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 h-full flex flex-col">
                {/* Product image */}
                <div className="aspect-square relative overflow-hidden">
                  {product.image_url ? (
                    <img 
                      src={product.image_url} 
                      alt={product.description || "Salon accessory"} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-pink-50 flex items-center justify-center">
                      <Sparkles className="h-12 w-12 text-pink-400" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 bg-pink-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
                    Accessory
                  </div>
                </div>
                
                {/* Product info */}
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-semibold text-lg mb-1 line-clamp-1 text-rose-800">{product.description}</h3>
                  <p className="text-sm text-rose-600 mb-3 line-clamp-2 flex-1">
                    {product.description}
                  </p>
                  
                  <div className="flex items-center justify-between mt-auto">
                    <div>
                      <p className="font-bold text-lg text-rose-800">
                        KSh {product.price?.toLocaleString()}
                      </p>
                    </div>
                    <Button size="sm" variant="outline" className="text-xs border-pink-300 text-pink-600 hover:bg-pink-50">
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
              
              {/* Animated border glow on hover */}
              <motion.div
                className="absolute inset-0 rounded-2xl bg-gradient-to-r from-pink-300/40 via-rose-300/40 to-pink-300/40 blur-md -z-10"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 0.8 }}
                transition={{ duration: 0.3 }}
              />
              
              {/* Floating animation for each card with more bounce */}
              <motion.div
                animate={{
                  y: [0, -10, 0],
                }}
                transition={{
                  duration: 2 + index * 0.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              
              {/* Sparkle effects */}
              <motion.div
                className="absolute -top-2 -right-2 w-3 h-3 bg-rose-400 rounded-full"
                initial={{ opacity: 0, scale: 0 }}
                whileHover={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              />
              <motion.div
                className="absolute -bottom-2 -left-2 w-2 h-2 bg-rose-400 rounded-full"
                initial={{ opacity: 0, scale: 0 }}
                whileHover={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              />
              
              {/* Additional sparkle effects for more liveliness */}
              <motion.div
                className="absolute top-4 left-4 w-2 h-2 bg-pink-400 rounded-full"
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: index * 0.5,
                }}
              />
            </motion.div>
          ))}
          {secondHandProducts.length === 0 && (
            <div className="col-span-full text-center py-8 text-rose-600">
              <p>No salon accessories available</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}