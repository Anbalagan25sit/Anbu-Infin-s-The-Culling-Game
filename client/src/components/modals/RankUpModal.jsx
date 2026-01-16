import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef } from 'react';
import useUIStore from '../../store/uiStore';
import { RANKS } from '../../utils/constants';

const RankUpModal = () => {
  const { showRankUp, rankUpData, closeRankUp } = useUIStore();
  const audioRef = useRef(null);
  
  useEffect(() => {
    if (showRankUp && rankUpData) {
      // Play rank up sound (optional - would need sound file)
      // audioRef.current?.play();
      
      // Auto close after animation
      const timer = setTimeout(() => {
        closeRankUp();
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [showRankUp, rankUpData, closeRankUp]);
  
  if (!rankUpData) return null;
  
  const oldRankData = RANKS[rankUpData.oldRank];
  const newRankData = RANKS[rankUpData.newRank];
  
  return (
    <AnimatePresence>
      {showRankUp && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90"
          onClick={closeRankUp}
        >
          {/* Background effects */}
          <div className="absolute inset-0 overflow-hidden">
            {/* Radial pulse */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 3, opacity: [0, 0.5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full"
              style={{ backgroundColor: newRankData.color }}
            />
            
            {/* Particle effects */}
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ 
                  opacity: 0,
                  x: '50vw',
                  y: '50vh',
                }}
                animate={{ 
                  opacity: [0, 1, 0],
                  x: `${Math.random() * 100}vw`,
                  y: `${Math.random() * 100}vh`,
                }}
                transition={{ 
                  duration: 2,
                  delay: i * 0.1,
                  repeat: Infinity,
                }}
                className="absolute w-2 h-2 rounded-full"
                style={{ backgroundColor: newRankData.color }}
              />
            ))}
          </div>
          
          {/* Main content */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ type: 'spring', duration: 0.8 }}
            className="relative text-center z-10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* "RANK UP" text */}
            <motion.h1
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-6xl md:text-8xl font-display font-bold mb-8"
              style={{ 
                color: newRankData.color,
                textShadow: `0 0 30px ${newRankData.color}, 0 0 60px ${newRankData.color}`,
              }}
            >
              RANK UP!
            </motion.h1>
            
            {/* Rank comparison */}
            <div className="flex items-center justify-center gap-8 mb-8">
              {/* Old rank */}
              <motion.div
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-center opacity-50"
              >
                <div 
                  className="w-24 h-24 rounded-2xl flex items-center justify-center text-4xl font-bold mb-2"
                  style={{ backgroundColor: `${oldRankData.color}40` }}
                >
                  <span style={{ color: oldRankData.color }}>{rankUpData.oldRank}</span>
                </div>
                <p className="text-gray-500 text-sm">{oldRankData.name}</p>
              </motion.div>
              
              {/* Arrow */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.7, type: 'spring' }}
                className="text-4xl"
              >
                →
              </motion.div>
              
              {/* New rank */}
              <motion.div
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-center"
              >
                <motion.div 
                  animate={{ 
                    boxShadow: [
                      `0 0 20px ${newRankData.color}`,
                      `0 0 60px ${newRankData.color}`,
                      `0 0 20px ${newRankData.color}`,
                    ],
                  }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className={`w-32 h-32 rounded-2xl flex items-center justify-center text-5xl font-bold mb-2 ${
                    rankUpData.newRank === 'NATIONAL' ? 'rainbow-glow' : ''
                  }`}
                  style={{ backgroundColor: `${newRankData.color}40` }}
                >
                  <span style={{ color: newRankData.color }}>
                    {rankUpData.newRank === 'NATIONAL' ? '★' : rankUpData.newRank}
                  </span>
                </motion.div>
                <p className="text-lg font-semibold" style={{ color: newRankData.color }}>
                  {newRankData.name}
                </p>
              </motion.div>
            </div>
            
            {/* New perks */}
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1 }}
              className="space-y-2 mb-8"
            >
              <p className="text-gray-400">New abilities unlocked:</p>
              <div className="flex justify-center gap-4 flex-wrap">
                <div className="px-4 py-2 rounded-lg bg-hunter-card border border-hunter-border">
                  <span className="text-neon-blue">+{Math.round((rankUpData.newRankData?.xpMultiplier - 1) * 100)}% XP Bonus</span>
                </div>
                <div className="px-4 py-2 rounded-lg bg-hunter-card border border-hunter-border">
                  <span className="text-neon-purple">{rankUpData.newRankData?.maxHabits} Max Quests</span>
                </div>
                {rankUpData.newRankData?.aura && (
                  <div className="px-4 py-2 rounded-lg bg-hunter-card border border-hunter-border">
                    <span className="text-neon-gold">✨ {rankUpData.newRankData.aura} unlocked</span>
                  </div>
                )}
              </div>
            </motion.div>
            
            {/* Continue button */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
              onClick={closeRankUp}
              className="btn-primary text-lg px-8 py-3"
              style={{ 
                backgroundColor: newRankData.color,
                boxShadow: `0 0 30px ${newRankData.color}50`,
              }}
            >
              Continue Hunting
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default RankUpModal;
