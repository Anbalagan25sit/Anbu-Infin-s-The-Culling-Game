import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import useUIStore from '../../store/uiStore';

const LevelUpModal = () => {
  const { showLevelUp, levelUpData, closeLevelUp } = useUIStore();
  
  useEffect(() => {
    if (showLevelUp) {
      const timer = setTimeout(() => {
        closeLevelUp();
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [showLevelUp, closeLevelUp]);
  
  return (
    <AnimatePresence>
      {showLevelUp && levelUpData && (
        <motion.div
          initial={{ opacity: 0, y: -100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -100 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[90] pointer-events-none"
        >
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              boxShadow: [
                '0 0 20px rgba(0, 212, 255, 0.5)',
                '0 0 60px rgba(0, 212, 255, 0.8)',
                '0 0 20px rgba(0, 212, 255, 0.5)',
              ],
            }}
            transition={{ duration: 0.5, repeat: 2 }}
            className="bg-hunter-card border border-neon-blue rounded-2xl px-8 py-6 text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1, rotate: 360 }}
              transition={{ type: 'spring', duration: 0.8 }}
              className="text-5xl mb-3"
            >
              ⬆️
            </motion.div>
            
            <h2 className="text-2xl font-display font-bold text-neon-blue mb-2">
              LEVEL UP!
            </h2>
            
            <div className="flex items-center justify-center gap-4">
              <span className="text-3xl font-bold text-gray-500">
                {levelUpData.oldLevel}
              </span>
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-2xl"
              >
                →
              </motion.span>
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: 'spring' }}
                className="text-4xl font-bold text-neon-blue text-glow-blue"
              >
                {levelUpData.newLevel}
              </motion.span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LevelUpModal;
