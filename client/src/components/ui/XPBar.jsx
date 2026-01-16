import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { formatNumber } from '../../utils/constants';

// Calculate level from XP (same formula as backend)
const calculateLevel = (totalXP) => Math.floor(0.3 * Math.sqrt(totalXP));
const calculateXPForLevel = (level) => Math.ceil(Math.pow(level / 0.3, 2));

const XPBar = ({ currentXP, showDetails = false, animated = true, size = 'md' }) => {
  const progress = useMemo(() => {
    const level = Math.max(calculateLevel(currentXP), 1);
    const currentLevelXP = calculateXPForLevel(level);
    const nextLevelXP = calculateXPForLevel(level + 1);
    const xpInCurrentLevel = currentXP - currentLevelXP;
    const xpNeededForNext = nextLevelXP - currentLevelXP;
    const percentage = Math.min((xpInCurrentLevel / xpNeededForNext) * 100, 100);
    
    return {
      level,
      currentXP: xpInCurrentLevel,
      requiredXP: xpNeededForNext,
      percentage,
      totalXP: currentXP,
    };
  }, [currentXP]);
  
  const heightClass = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  }[size];

  const isOverflowing = progress.percentage > 80;
  
  return (
    <div className="w-full">
      {showDetails && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-gray-500">
            Lv.{progress.level} → Lv.{progress.level + 1}
          </span>
          <span className="text-xs text-red-400 font-mono">
            {formatNumber(progress.currentXP)} / {formatNumber(progress.requiredXP)} CE
          </span>
        </div>
      )}
      
      <div className={`w-full ${heightClass} bg-hunter-border rounded-full overflow-hidden relative`}>
        <motion.div
          className="h-full bg-gradient-to-r from-red-700 via-red-500 to-red-600 rounded-full relative"
          initial={animated ? { width: 0 } : false}
          animate={{ width: `${progress.percentage}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{
            boxShadow: isOverflowing ? '0 0 15px rgba(220, 38, 38, 0.8)' : 'none',
          }}
        >
          {/* Cursed energy pulse effect */}
          <motion.div 
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" 
          />
        </motion.div>
      </div>
      
      {showDetails && (
        <div className="flex justify-center mt-1">
          <span className={`text-xs ${isOverflowing ? 'text-red-500 font-bold animate-pulse' : 'text-gray-600'}`}>
            {isOverflowing 
              ? '[ CURSED ENERGY OVERFLOWING ]' 
              : `${progress.percentage.toFixed(1)}% to next level`
            }
          </span>
        </div>
      )}
    </div>
  );
};

export default XPBar;
