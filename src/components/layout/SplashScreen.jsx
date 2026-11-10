import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BrandLogo } from '../ui/BrandLogo'

export function SplashScreen({ onComplete }) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    // Show the splash screen for 2.5 seconds, then fade out
    const timer = setTimeout(() => {
      setIsVisible(false)
      // Wait for the exit animation (0.8s) to finish before telling App to show the main UI
      setTimeout(onComplete, 800) 
    }, 2500)

    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0a0104]"
        >
          {/* Ambient Background Glow */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute w-[400px] h-[400px] bg-[#ff5c7c]/10 rounded-full blur-[100px] pointer-events-none" 
          />

          {/* Glowing Logo Container */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ 
              scale: [1, 1.05, 1], 
              opacity: 1,
              filter: [
                "drop-shadow(0 0 10px rgba(255,92,124,0.2))", 
                "drop-shadow(0 0 30px rgba(255,92,124,0.6))", 
                "drop-shadow(0 0 10px rgba(255,92,124,0.2))"
              ]
            }}
            transition={{ 
              scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
              filter: { duration: 2, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 0.5 }
            }}
            className="relative z-10 p-6 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl"
          >
            <BrandLogo className="w-24 h-24" />
          </motion.div>

          {/* App Name Animation */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="relative z-10 mt-8 text-3xl font-display font-bold text-white tracking-[0.2em]"
          >
            DAYNIX
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="relative z-10 mt-2 text-sm text-[#ff5c7c] font-medium tracking-widest uppercase"
          >
            Consistency is Key
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}