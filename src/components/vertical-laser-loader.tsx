"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useLoading } from "@/contexts/LoadingContext";
import Image from "next/image";

export function VerticalLaserLoader() {
  const { isLoading } = useLoading();

  return (
    <AnimatePresence mode="wait">
      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ 
            opacity: 0,
            clipPath: "circle(0% at 50% 50%)"
          }}
          transition={{ 
            duration: 0.3
          }}
          className="fixed inset-0 z-[9999] pointer-events-none flex items-center justify-center"
          style={{ background: 'rgba(255, 255, 255, 0.95)' }}
        >
          {/* Center Logo */}
          <motion.div
            initial={{ scale: 0, opacity: 0, rotate: -180 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0, rotate: 180 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
            className="absolute inset-0 flex items-center justify-center z-50"
          >
            <div className="relative w-40 h-24">
              {/* Logo - No Background */}
              <Image
                src="/HBC-LOGO-1-300x81.webp"
                alt="نوین تاک"
                fill
                className="object-contain"
                priority
              />
              
              {/* Logo Glow Effect Only */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-red-500/20 via-yellow-500/20 to-red-500/20 rounded-xl blur-xl -z-10"
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.2, 0.4, 0.2]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            </div>
          </motion.div>

          {/* Top to Center Laser Beam - Extended */}
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ 
              height: "calc(50vh + 40px)",
              opacity: [0, 1, 0.8, 1, 0.9, 1]
            }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ 
              duration: 1.0,
              ease: "easeOut",
              delay: 0.2,
              opacity: {
                duration: 0.4,
                repeat: Infinity,
                repeatType: "reverse"
              }
            }}
            className="absolute top-0 left-1/2 transform -translate-x-1/2 w-3 bg-gradient-to-b from-red-500 via-red-400 to-yellow-400 z-5"
            style={{
              boxShadow: '0 0 40px rgba(239, 68, 68, 0.9), 0 0 80px rgba(239, 68, 68, 0.5), 0 0 120px rgba(239, 68, 68, 0.3)',
              filter: 'blur(0.2px)'
            }}
          />
          
          {/* Top Beam Additional Glow - Extended */}
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ 
              height: "calc(50vh + 40px)",
              opacity: [0, 0.7, 0.5, 0.7, 0.4, 0.7]
            }}
            exit={{ opacity: 0 }}
            transition={{ 
              duration: 1.0,
              ease: "easeOut",
              delay: 0.2,
              opacity: {
                duration: 0.6,
                repeat: Infinity,
                repeatType: "reverse"
              }
            }}
            className="absolute top-0 left-1/2 transform -translate-x-1/2 w-8 bg-gradient-to-b from-red-400/60 via-red-300/40 to-yellow-300/60 blur-sm z-0"
          />

          {/* Bottom to Center Laser Beam - Extended */}
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ 
              height: "calc(50vh + 40px)",
              opacity: [0, 1, 0.8, 1, 0.9, 1]
            }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ 
              duration: 1.0,
              ease: "easeOut",
              delay: 0.4,
              opacity: {
                duration: 0.4,
                repeat: Infinity,
                repeatType: "reverse"
              }
            }}
            className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-3 bg-gradient-to-t from-red-500 via-red-400 to-yellow-400 z-5"
            style={{
              boxShadow: '0 0 40px rgba(239, 68, 68, 0.9), 0 0 80px rgba(239, 68, 68, 0.5), 0 0 120px rgba(239, 68, 68, 0.3)',
              filter: 'blur(0.2px)'
            }}
          />
          
          {/* Bottom Beam Additional Glow - Extended */}
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ 
              height: "calc(50vh + 40px)",
              opacity: [0, 0.7, 0.5, 0.7, 0.4, 0.7]
            }}
            exit={{ opacity: 0 }}
            transition={{ 
              duration: 1.0,
              ease: "easeOut",
              delay: 0.4,
              opacity: {
                duration: 0.6,
                repeat: Infinity,
                repeatType: "reverse"
              }
            }}
            className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 bg-gradient-to-t from-red-400/60 via-red-300/40 to-yellow-300/60 blur-sm z-0"
          />

          {/* Laser Impact Points on Top Beam - More Points */}
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.div
              key={`top-${i}`}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: [0, 1, 0],
                opacity: [0, 1, 0],
                x: [0, Math.random() * 16 - 8, 0]
              }}
              transition={{
                duration: 0.8,
                delay: 0.3 + (i * 0.05),
                repeat: Infinity,
                repeatType: "loop"
              }}
              className="absolute left-1/2 w-3 h-3 bg-yellow-400 rounded-full blur-sm z-10"
              style={{
                top: `${5 + (i * 7)}%`,
                transform: 'translateX(-50%)',
                boxShadow: '0 0 15px rgba(251, 191, 36, 0.9)'
              }}
            />
          ))}

          {/* Laser Impact Points on Bottom Beam - More Points */}
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.div
              key={`bottom-${i}`}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: [0, 1, 0],
                opacity: [0, 1, 0],
                x: [0, Math.random() * 16 - 8, 0]
              }}
              transition={{
                duration: 0.8,
                delay: 0.5 + (i * 0.05),
                repeat: Infinity,
                repeatType: "loop"
              }}
              className="absolute left-1/2 w-3 h-3 bg-yellow-400 rounded-full blur-sm z-10"
              style={{
                bottom: `${5 + (i * 7)}%`,
                transform: 'translateX(-50%)',
                boxShadow: '0 0 15px rgba(251, 191, 36, 0.9)'
              }}
            />
          ))}

          {/* Central Impact Sparks around Logo */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center z-40"
          >
            {Array.from({ length: 20 }).map((_, i) => (
              <motion.div
                key={`spark-${i}`}
                initial={{ 
                  scale: 0,
                  x: 0,
                  y: 0,
                  opacity: 0
                }}
                animate={{
                  scale: [0, 1.8, 0],
                  x: [0, Math.cos((i * 18) * Math.PI / 180) * 100],
                  y: [0, Math.sin((i * 18) * Math.PI / 180) * 100],
                  opacity: [0, 1, 0]
                }}
                transition={{
                  duration: 1.5,
                  delay: 0.8 + (i * 0.02),
                  repeat: Infinity,
                  repeatType: "loop"
                }}
                className="absolute w-2 h-2 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full"
                style={{
                  boxShadow: '0 0 12px rgba(251, 191, 36, 0.9)'
                }}
              />
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
} 