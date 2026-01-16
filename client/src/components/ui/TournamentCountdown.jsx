import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Custom hook for countdown logic
const useCountdown = (targetTime) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    total: 0,
    expired: false,
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const target = new Date(targetTime).getTime();
      const difference = target - now;

      if (difference <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0, expired: true };
      }

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / (1000 * 60)) % 60),
        seconds: Math.floor((difference / 1000) % 60),
        total: Math.floor(difference / 1000),
        expired: false,
      };
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetTime]);

  return timeLeft;
};

// Get next tournament reset time (next Monday 00:00)
const getNextTournamentReset = () => {
  const now = new Date();
  const nextMonday = new Date(now);
  nextMonday.setDate(now.getDate() + ((8 - now.getDay()) % 7 || 7));
  nextMonday.setHours(0, 0, 0, 0);
  return nextMonday;
};

const TournamentCountdown = ({ 
  targetTime = getNextTournamentReset(),
  title = "CULLING GAME",
  subtitle = "TOURNAMENT RESET",
  onExpire,
  alwaysShow = true,
}) => {
  const timeLeft = useCountdown(targetTime);
  const [showFullscreen, setShowFullscreen] = useState(false);
  const [hasExpired, setHasExpired] = useState(false);

  // Danger thresholds
  const isDanger = timeLeft.total <= 3600 && timeLeft.total > 0; // Last hour
  const isCritical = timeLeft.total <= 60 && timeLeft.total > 0; // Last minute
  const isFinal = timeLeft.total <= 10 && timeLeft.total > 0; // Last 10 seconds

  // Handle expiration
  useEffect(() => {
    if (timeLeft.expired && !hasExpired) {
      setHasExpired(true);
      if (onExpire) onExpire();
    }
  }, [timeLeft.expired, hasExpired, onExpire]);

  // Auto-show fullscreen warning at critical time
  useEffect(() => {
    if (isCritical && !showFullscreen) {
      setShowFullscreen(true);
    }
  }, [isCritical, showFullscreen]);

  const formatNumber = (num) => String(num).padStart(2, '0');

  if (!alwaysShow && timeLeft.total > 86400) return null;

  return (
    <>
      {/* Main Countdown Card */}
      <motion.div
        className={`tournament-countdown relative overflow-hidden rounded-2xl border-2 transition-all duration-300 ${
          isDanger
            ? 'bg-gradient-to-br from-red-950/95 via-black to-red-950/95 border-red-500/80'
            : 'bg-gradient-to-br from-hunter-card via-hunter-dark to-hunter-card border-hunter-border'
        }`}
        animate={isFinal ? { x: [0, -3, 3, -3, 3, 0] } : {}}
        transition={{ duration: 0.1, repeat: isFinal ? Infinity : 0 }}
        style={{
          boxShadow: isDanger
            ? '0 0 60px rgba(239, 68, 68, 0.4), inset 0 0 60px rgba(239, 68, 68, 0.1)'
            : '0 0 30px rgba(0, 0, 0, 0.5)',
        }}
      >
        {/* Animated background effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="scan-lines absolute inset-0 opacity-20" />
          <div className={`absolute inset-0 ${isDanger ? 'matrix-grid-red' : 'matrix-grid-blue'} opacity-10`} />
          {isDanger && <div className="glitch-overlay absolute inset-0 pointer-events-none" />}
          
          {/* Corner decorations */}
          <div className={`absolute top-0 left-0 w-20 h-20 border-l-2 border-t-2 ${isDanger ? 'border-red-500/60' : 'border-neon-blue/40'}`} />
          <div className={`absolute top-0 right-0 w-20 h-20 border-r-2 border-t-2 ${isDanger ? 'border-red-500/60' : 'border-neon-blue/40'}`} />
          <div className={`absolute bottom-0 left-0 w-20 h-20 border-l-2 border-b-2 ${isDanger ? 'border-red-500/60' : 'border-neon-blue/40'}`} />
          <div className={`absolute bottom-0 right-0 w-20 h-20 border-r-2 border-b-2 ${isDanger ? 'border-red-500/60' : 'border-neon-blue/40'}`} />
        </div>

        <div className="relative z-10 p-6">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="flex items-center justify-center gap-2 mb-3">
              <motion.div
                animate={{ opacity: [1, 0.3, 1], scale: [1, 1.2, 1] }}
                transition={{ duration: isDanger ? 0.5 : 2, repeat: Infinity }}
                className={`w-3 h-3 rounded-full ${isDanger ? 'bg-red-500' : 'bg-neon-blue'}`}
              />
              <span className={`font-mono text-xs tracking-[0.3em] uppercase ${
                isDanger ? 'text-red-400' : 'text-neon-blue'
              }`}>
                {isDanger ? 'SYSTEM ALERT' : 'SYSTEM ONLINE'}
              </span>
              <motion.div
                animate={{ opacity: [1, 0.3, 1], scale: [1, 1.2, 1] }}
                transition={{ duration: isDanger ? 0.5 : 2, repeat: Infinity }}
                className={`w-3 h-3 rounded-full ${isDanger ? 'bg-red-500' : 'bg-neon-blue'}`}
              />
            </div>

            <motion.h2
              className={`font-display text-2xl font-bold tracking-wider ${
                isDanger ? 'text-red-500' : 'text-white'
              }`}
              animate={isDanger ? { opacity: [1, 0.8, 1] } : {}}
              transition={{ duration: 0.3, repeat: Infinity }}
            >
              {title}
            </motion.h2>
            <p className={`font-mono text-sm tracking-[0.2em] mt-1 ${
              isDanger ? 'text-red-400/80' : 'text-gray-400'
            }`}>
              {subtitle}
            </p>
          </div>

          {/* Main countdown display */}
          <div className="flex items-center justify-center gap-2 md:gap-4 mb-6">
            {timeLeft.days > 0 && (
              <>
                <TimeUnit value={formatNumber(timeLeft.days)} label="DAYS" isDanger={isDanger} isCritical={isCritical} />
                <Separator isDanger={isDanger} />
              </>
            )}
            <TimeUnit value={formatNumber(timeLeft.hours)} label="HOURS" isDanger={isDanger} isCritical={isCritical} />
            <Separator isDanger={isDanger} />
            <TimeUnit value={formatNumber(timeLeft.minutes)} label="MINS" isDanger={isDanger} isCritical={isCritical} />
            <Separator isDanger={isDanger} />
            <TimeUnit value={formatNumber(timeLeft.seconds)} label="SECS" isDanger={isDanger} isCritical={isCritical} isSeconds />
          </div>

          {/* Warning message */}
          <motion.div
            className="text-center"
            animate={isDanger ? { opacity: [1, 0.6, 1] } : {}}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <p className={`font-mono text-xs tracking-wider ${isDanger ? 'text-red-400' : 'text-gray-500'}`}>
              {isDanger ? '[ TIME REMAINING UNTIL RESET ]' : '[ NEXT TOURNAMENT CYCLE ]'}
            </p>
            {isDanger && (
              <p className="font-mono text-xs text-red-500/60 mt-2 tracking-wide">
                ARE YOU STILL WILLING TO CONTINUE?
              </p>
            )}
          </motion.div>

          {isDanger && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowFullscreen(true)}
              className="w-full mt-4 py-3 bg-red-600/20 hover:bg-red-600/40 border border-red-500/50 
                         rounded-lg font-mono text-red-400 text-sm tracking-wider transition-all
                         hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]"
            >
              EXPAND VIEW
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Fullscreen overlay */}
      <AnimatePresence>
        {showFullscreen && (
          <FullscreenWarning
            timeLeft={timeLeft}
            isDanger={isDanger}
            isCritical={isCritical}
            isFinal={isFinal}
            title={title}
            onClose={() => setShowFullscreen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
};

// Time unit component
const TimeUnit = ({ value, label, isDanger, isCritical, isSeconds }) => (
  <div className="text-center">
    <motion.div
      className={`
        relative px-3 py-3 md:px-5 md:py-4 rounded-xl font-mono font-bold
        text-3xl md:text-5xl lg:text-6xl
        ${isDanger
          ? 'bg-red-900/40 text-red-500 border border-red-500/30'
          : 'bg-hunter-border/50 text-white border border-hunter-border'
        }
      `}
      animate={isSeconds ? { scale: [1, 1.02, 1] } : {}}
      transition={{ duration: 1, repeat: Infinity }}
      style={{
        textShadow: isDanger
          ? '0 0 20px rgba(239, 68, 68, 0.8), 0 0 40px rgba(239, 68, 68, 0.5)'
          : '0 0 10px rgba(255, 255, 255, 0.3)',
      }}
    >
      {value}
      {isDanger && (
        <motion.div
          className="absolute inset-0 rounded-xl"
          animate={{
            boxShadow: [
              '0 0 20px rgba(239, 68, 68, 0.3)',
              '0 0 40px rgba(239, 68, 68, 0.6)',
              '0 0 20px rgba(239, 68, 68, 0.3)',
            ],
          }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}
    </motion.div>
    <span className={`text-xs font-mono tracking-wider mt-2 block ${isDanger ? 'text-red-400/60' : 'text-gray-500'}`}>
      {label}
    </span>
  </div>
);

// Separator colon
const Separator = ({ isDanger }) => (
  <motion.span
    className={`text-3xl md:text-5xl font-bold ${isDanger ? 'text-red-500' : 'text-gray-600'}`}
    animate={{ opacity: [1, 0.3, 1] }}
    transition={{ duration: 1, repeat: Infinity }}
  >
    :
  </motion.span>
);

// Fullscreen warning overlay
const FullscreenWarning = ({ timeLeft, isDanger, isCritical, isFinal, title, onClose }) => {
  const formatNumber = (num) => String(num).padStart(2, '0');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[999] flex items-center justify-center cursor-pointer"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/98" />
      <div className="absolute inset-0 matrix-floor opacity-30" />
      <div className="absolute inset-0 scan-lines-heavy opacity-50" />
      <div className="absolute inset-0 vignette-red" />

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        className="relative z-10 text-center px-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-center gap-4 mb-8">
          <motion.div 
            className="h-px w-32 bg-gradient-to-r from-transparent to-red-500"
            animate={{ scaleX: [0.5, 1, 0.5], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <motion.span
            className="text-red-500 font-mono text-sm tracking-[0.5em]"
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            SYSTEM ALERT
          </motion.span>
          <motion.div 
            className="h-px w-32 bg-gradient-to-l from-transparent to-red-500"
            animate={{ scaleX: [0.5, 1, 0.5], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>

        <motion.h1
          className="font-display text-4xl md:text-6xl font-bold text-red-500 mb-4 tracking-wider"
          animate={isFinal ? { x: [0, -5, 5, -5, 5, 0] } : {}}
          transition={{ duration: 0.15, repeat: isFinal ? Infinity : 0 }}
          style={{ textShadow: '0 0 30px rgba(239, 68, 68, 1), 0 0 60px rgba(239, 68, 68, 0.8)' }}
        >
          {title}
        </motion.h1>

        <p className="font-mono text-red-400/80 tracking-[0.3em] mb-12">TOURNAMENT RESET IMMINENT</p>

        <motion.div
          className="mb-12"
          animate={isFinal ? { scale: [1, 1.02, 1], x: [0, -3, 3, 0] } : { scale: [1, 1.01, 1] }}
          transition={{ duration: isFinal ? 0.1 : 1, repeat: Infinity }}
        >
          <div className="font-mono font-bold text-red-500 tracking-wider"
            style={{
              fontSize: 'clamp(4rem, 15vw, 12rem)',
              textShadow: '0 0 20px rgba(239, 68, 68, 1), 0 0 40px rgba(239, 68, 68, 0.9), 0 0 80px rgba(239, 68, 68, 0.7)',
            }}
          >
            {timeLeft.hours > 0 && `${formatNumber(timeLeft.hours)}:`}
            {formatNumber(timeLeft.minutes)}:{formatNumber(timeLeft.seconds)}
          </div>
        </motion.div>

        <motion.div animate={{ opacity: [1, 0.6, 1] }} transition={{ duration: 1.5, repeat: Infinity }} className="space-y-4">
          <p className="font-mono text-lg text-red-400 tracking-wider">TIME REMAINING UNTIL RANKINGS RESET</p>
          <p className="font-mono text-sm text-red-500/50 tracking-wide">[ ARE YOU STILL WILLING TO CONTINUE? ]</p>
        </motion.div>

        <motion.button
          whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(239, 68, 68, 0.5)' }}
          whileTap={{ scale: 0.95 }}
          onClick={onClose}
          className="mt-12 px-12 py-4 bg-red-600/20 hover:bg-red-600/40 border-2 border-red-500/50 
                     rounded-lg font-mono text-red-400 tracking-[0.2em] transition-all"
        >
          RETURN TO BATTLE
        </motion.button>

        <div className="absolute -top-8 -left-8 w-24 h-24 border-l-2 border-t-2 border-red-500/40" />
        <div className="absolute -top-8 -right-8 w-24 h-24 border-r-2 border-t-2 border-red-500/40" />
        <div className="absolute -bottom-8 -left-8 w-24 h-24 border-l-2 border-b-2 border-red-500/40" />
        <div className="absolute -bottom-8 -right-8 w-24 h-24 border-r-2 border-b-2 border-red-500/40" />
      </motion.div>
    </motion.div>
  );
};

export default TournamentCountdown;
export { getNextTournamentReset };
