import React from 'react';
import { motion } from 'motion/react';

interface MascotteKawaiiProps {
  mood?: 'happy' | 'excited' | 'worried' | 'celebrate';
  size?: 'sm' | 'md' | 'lg';
}

export function MascotteKawaii({ mood = 'happy', size = 'md' }: MascotteKawaiiProps) {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
  };

  const expressions = {
    happy: '😊',
    excited: '🤩',
    worried: '😰',
    celebrate: '🎉',
  };

  return (
    <motion.div
      className={`${sizeClasses[size]} flex items-center justify-center rounded-full bg-gradient-to-br from-[#FFB6D9] to-[#D4ADFC] shadow-lg`}
      animate={{
        scale: [1, 1.1, 1],
        rotate: [0, 5, -5, 0],
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        repeatType: 'reverse',
      }}
    >
      <span className="text-2xl">{expressions[mood]}</span>
    </motion.div>
  );
}
