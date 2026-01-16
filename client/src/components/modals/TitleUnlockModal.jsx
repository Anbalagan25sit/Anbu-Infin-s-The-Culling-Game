import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import useUIStore from '../../store/uiStore';

const TitleUnlockModal = () => {
  const { showTitleUnlock, newTitles, closeTitleUnlock } = useUIStore();
  
  useEffect(() => {
    if (showTitleUnlock) {
      const timer = setTimeout(() => {
        closeTitleUnlock();
      }, 4000);
      
      return () => clearTimeout(timer);
    }
  }, [showTitleUnlock, closeTitleUnlock]);
  
  return (
    <AnimatePresence>
      {showTitleUnlock && newTitles.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/70"
          onClick={closeTitleUnlock}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="bg-hunter-card border border-neon-gold rounded-2xl p-8 text-center max-w-md mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', duration: 0.8 }}
              className="text-6xl mb-4"
            >
              🏆
            </motion.div>
            
            <h2 className="text-2xl font-display font-bold text-neon-gold mb-6">
              Title Unlocked!
            </h2>
            
            <div className="space-y-4">
              {newTitles.map((title, index) => (
                <motion.div
                  key={title.name}
                  initial={{ x: -50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.3 + index * 0.2 }}
                  className="flex items-center gap-4 p-4 bg-hunter-border/50 rounded-xl"
                >
                  <span className="text-3xl">{title.icon}</span>
                  <div className="text-left">
                    <h3 className="font-bold text-white">{title.name}</h3>
                    <p className="text-sm text-gray-400">{title.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
            
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              onClick={closeTitleUnlock}
              className="mt-6 btn-primary"
            >
              Claim Title
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TitleUnlockModal;
