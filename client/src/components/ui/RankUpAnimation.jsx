import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RANKS } from '../../utils/constants';

const RankUpAnimation = ({ 
  isVisible, 
  newRank, 
  onComplete,
  previousRank 
}) => {
  const [phase, setPhase] = useState(0);
  const rankData = RANKS[newRank] || RANKS.E;
  const prevRankData = RANKS[previousRank] || RANKS.E;

  useEffect(() => {
    if (!isVisible) {
      setPhase(0);
      return;
    }

    // Phase sequence
    const timers = [
      setTimeout(() => setPhase(1), 500),    // Darkening
      setTimeout(() => setPhase(2), 1500),   // Cursed energy surge
      setTimeout(() => setPhase(3), 3000),   // Rank reveal
      setTimeout(() => setPhase(4), 5000),   // Text reveal
      setTimeout(() => setPhase(5), 7000),   // Fade out
      setTimeout(() => {
        setPhase(0);
        onComplete?.();
      }, 8500),
    ];

    return () => timers.forEach(clearTimeout);
  }, [isVisible, onComplete]);

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] pointer-events-none"
      >
        {/* Phase 1: Dark overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: phase >= 1 ? 1 : 0 }}
          className="absolute inset-0 bg-black"
        />

        {/* Phase 2: Cursed energy particles */}
        {phase >= 2 && (
          <div className="absolute inset-0 overflow-hidden">
            {/* Red energy waves */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 3, 5], opacity: [0, 0.8, 0] }}
              transition={{ duration: 2, repeat: 2 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(220, 38, 38, 0.8) 0%, transparent 70%)',
              }}
            />

            {/* Floating cursed energy particles */}
            {[...Array(30)].map((_, i) => (
              <motion.div
                key={i}
                initial={{
                  x: Math.random() * window.innerWidth,
                  y: window.innerHeight + 50,
                  opacity: 0,
                }}
                animate={{
                  y: -50,
                  opacity: [0, 1, 1, 0],
                  x: Math.random() * window.innerWidth,
                }}
                transition={{
                  duration: 2 + Math.random() * 2,
                  delay: Math.random() * 1.5,
                  repeat: Infinity,
                }}
                className="absolute w-2 h-2 bg-red-500 rounded-full"
                style={{
                  boxShadow: '0 0 10px #dc2626, 0 0 20px #dc2626',
                }}
              />
            ))}

            {/* Scan lines */}
            <div className="absolute inset-0 scan-lines-heavy opacity-30" />
          </div>
        )}

        {/* Phase 3: Rank symbol reveal */}
        {phase >= 3 && (
          <motion.div
            initial={{ scale: 0, opacity: 0, rotateY: 180 }}
            animate={{ scale: 1, opacity: 1, rotateY: 0 }}
            transition={{ duration: 0.8, type: 'spring', damping: 12 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center"
          >
            {/* Rank symbol */}
            <motion.div
              animate={{
                textShadow: [
                  '0 0 20px rgba(220, 38, 38, 0.5)',
                  '0 0 60px rgba(220, 38, 38, 1)',
                  '0 0 20px rgba(220, 38, 38, 0.5)',
                ],
              }}
              transition={{ duration: 1, repeat: Infinity }}
              className="text-[150px] md:text-[200px] font-bold text-red-600 leading-none"
              style={{ fontFamily: 'serif' }}
            >
              {rankData.symbol}
            </motion.div>

            {/* Rank name */}
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-4xl md:text-6xl font-display font-bold text-white mt-4 tracking-wider"
              style={{
                textShadow: '0 0 30px rgba(220, 38, 38, 0.8)',
              }}
            >
              {rankData.shortName}
            </motion.h2>

            {/* Decorative lines */}
            <div className="flex items-center justify-center gap-4 mt-6">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.8, duration: 0.5 }}
                className="h-0.5 w-32 bg-gradient-to-r from-transparent to-red-500"
              />
              <span className="text-red-500 text-2xl">☠</span>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.8, duration: 0.5 }}
                className="h-0.5 w-32 bg-gradient-to-l from-transparent to-red-500"
              />
            </div>
          </motion.div>
        )}

        {/* Phase 4: Rank up text */}
        {phase >= 4 && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-1/4 left-1/2 -translate-x-1/2 text-center"
          >
            {/* Main rank up text */}
            <motion.p
              animate={{ opacity: [1, 0.7, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="text-2xl md:text-4xl font-mono font-bold text-red-500 tracking-[0.3em] glitch-text"
            >
              {rankData.rankUpText}
            </motion.p>

            {/* Previous rank transition */}
            <div className="mt-6 flex items-center justify-center gap-4 text-gray-400">
              <span className="text-lg line-through opacity-50">{prevRankData.shortName}</span>
              <motion.span
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="text-red-500"
              >
                →
              </motion.span>
              <span className="text-lg text-red-400 font-bold">{rankData.shortName}</span>
            </div>

            {/* Cursed energy text */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ delay: 0.5, duration: 2, repeat: Infinity }}
              className="mt-4 text-sm text-red-600/60 font-mono tracking-widest"
            >
              [ CURSED ENERGY OVERFLOWING ]
            </motion.p>
          </motion.div>
        )}

        {/* Phase 5: Fade out with final burst */}
        {phase >= 5 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1.5 }}
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(circle at center, rgba(220, 38, 38, 0.3) 0%, transparent 70%)',
            }}
          />
        )}

        {/* Corner decorations */}
        {phase >= 3 && (
          <>
            <div className="absolute top-8 left-8 w-24 h-24 border-l-2 border-t-2 border-red-500/50" />
            <div className="absolute top-8 right-8 w-24 h-24 border-r-2 border-t-2 border-red-500/50" />
            <div className="absolute bottom-8 left-8 w-24 h-24 border-l-2 border-b-2 border-red-500/50" />
            <div className="absolute bottom-8 right-8 w-24 h-24 border-r-2 border-b-2 border-red-500/50" />
          </>
        )}

        {/* Screen shake effect */}
        {phase >= 2 && phase < 5 && (
          <motion.div
            animate={{ x: [0, -2, 2, -2, 0], y: [0, 2, -2, 2, 0] }}
            transition={{ duration: 0.1, repeat: Infinity }}
            className="absolute inset-0"
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default RankUpAnimation;
