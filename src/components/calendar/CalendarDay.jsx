import { motion } from 'framer-motion'

export function CalendarDay({ cell, isCompleted, isToday, isMarkable, onClick }) {
  return (
    <div className="aspect-square p-1">
      <motion.button
        whileHover={isMarkable ? { scale: 0.95 } : {}}
        whileTap={isMarkable ? { scale: 0.85 } : {}}
        onClick={() => isMarkable && onClick(cell.key)}
        disabled={!isMarkable}
        className={`
          relative w-full h-full flex items-center justify-center rounded-xl transition-colors duration-200
          ${!cell.inMonth ? 'text-white/20' : 'text-white/80'}
          ${isToday && !isCompleted ? 'ring-1 ring-[#ff5c7c] bg-[#ff5c7c]/10' : ''}
          ${isMarkable ? 'cursor-pointer hover:bg-white/10 hover:shadow-[inset_0_0_10px_rgba(255,92,124,0.1)]' : 'cursor-default opacity-50'}
          ${isCompleted ? 'bg-[#ff5c7c]/10 hover:bg-[#ff5c7c]/20' : ''}
        `}
      >
        <span className={`
          text-sm font-medium z-10
          ${isCompleted ? 'text-[#ff5c7c] font-bold' : ''}
          ${isToday && !isCompleted ? 'text-[#ff5c7c] font-bold' : ''}
        `}>
          {cell.date.getDate()}
        </span>

        {/* The Cross mark and Strike-through */}
        {isCompleted && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden"
          >
            {/* Strike-through line */}
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: '120%' }}
              transition={{ duration: 0.3 }}
              className="absolute h-[1.5px] bg-[#ff5c7c]/60 rotate-[-45deg] shadow-[0_0_8px_rgba(255,92,124,0.8)]"
            />
            {/* Cross mark */}
            <span className="text-[#ff5c7c]/80 text-lg font-bold translate-y-[-1px] drop-shadow-[0_0_4px_rgba(255,92,124,0.8)]">✕</span>
          </motion.div>
        )}
      </motion.button>
    </div>
  )
}