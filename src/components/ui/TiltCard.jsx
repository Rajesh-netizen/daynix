import { useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

export function TiltCard({ children, className = '' }) {
  const ref = useRef(null)
  
  // Motion values for X and Y (default to center: 0.5)
  const x = useMotionValue(0.5)
  const y = useMotionValue(0.5)

  // Smooth out the motion with spring physics
  const springConfig = { damping: 20, stiffness: 150, mass: 0.5 }
  const rotateX = useSpring(useTransform(y, [0, 1], [7, -7]), springConfig)
  const rotateY = useSpring(useTransform(x, [0, 1], [-7, 7]), springConfig)

  // Light glare position
  const glareX = useSpring(useTransform(x, [0, 1], ['0%', '100%']), springConfig)
  const glareY = useSpring(useTransform(y, [0, 1], ['0%', '100%']), springConfig)

  const handleMouseMove = (e) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    
    // Calculate mouse position relative to the card (0 to 1)
    const width = rect.width
    const height = rect.height
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    
    const xPct = mouseX / width
    const yPct = mouseY / height

    x.set(xPct)
    y.set(yPct)
  }

  const handleMouseLeave = () => {
    // Reset to center when mouse leaves
    x.set(0.5)
    y.set(0.5)
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchMove={(e) => {
        // Support touch devices
        const touch = e.touches[0]
        if (!ref.current || !touch) return
        const rect = ref.current.getBoundingClientRect()
        x.set((touch.clientX - rect.left) / rect.width)
        y.set((touch.clientY - rect.top) / rect.height)
      }}
      onTouchEnd={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      className={`relative ${className}`}
    >
      {children}
      
      {/* Dynamic Light Glare Overlay */}
      <motion.div
        className="absolute inset-0 z-30 pointer-events-none rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: useTransform(
            [glareX, glareY],
            ([gx, gy]) => `radial-gradient(circle at ${gx} ${gy}, rgba(255,255,255,0.08) 0%, transparent 60%)`
          ),
        }}
      />
    </motion.div>
  )
}