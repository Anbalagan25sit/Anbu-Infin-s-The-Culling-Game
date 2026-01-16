import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const CountdownTimer = ({ targetDate, label = 'Time Remaining', onComplete }) => {
  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
    total: 0,
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const target = new Date(targetDate);
      const difference = target - now;

      if (difference <= 0) {
        onComplete?.();
        return { hours: 0, minutes: 0, seconds: 0, total: 0 };
      }

      return {
        hours: Math.floor(difference / (1000 * 60 * 60)),
        minutes: Math.floor((difference / (1000 * 60)) % 60),
        seconds: Math.floor((difference / 1000) % 60),
        total: difference,
      };
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate, onComplete]);

  const formatTime = (num) => String(num).padStart(2, '0');

  const isUrgent = timeLeft.total > 0 && timeLeft.hours < 1;
  const isCritical = timeLeft.total > 0 && timeLeft.hours < 1 && timeLeft.minutes < 10;

  return (
    <div className="relative">
      {label && (
        <div className={`text-xs font-medium mb-1 ${isCritical ? 'text-red-400' : 'text-gray-500'}`}>
          {label}
        </div>
      )}
      
      <div className="flex items-center gap-1">
        <TimeBlock value={formatTime(timeLeft.hours)} label="HR" isCritical={isCritical} />
        <span className={`text-lg font-bold ${isCritical ? 'text-red-500 animate-pulse' : 'text-gray-600'}`}>:</span>
        <TimeBlock value={formatTime(timeLeft.minutes)} label="MIN" isCritical={isCritical} />
        <span className={`text-lg font-bold ${isCritical ? 'text-red-500 animate-pulse' : 'text-gray-600'}`}>:</span>
        <TimeBlock value={formatTime(timeLeft.seconds)} label="SEC" isUrgent={isUrgent} isCritical={isCritical} />
      </div>

      {isCritical && (
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="absolute -inset-2 bg-red-500/10 rounded-lg pointer-events-none"
        />
      )}
    </div>
  );
};

const TimeBlock = ({ value, label, isUrgent, isCritical }) => (
  <div className={`
    relative px-2 py-1 rounded-lg 
    ${isCritical 
      ? 'bg-red-900/30 border border-red-500/50' 
      : isUrgent 
        ? 'bg-orange-900/20 border border-orange-500/30' 
        : 'bg-hunter-dark/50 border border-gray-700/50'
    }
  `}>
    <div className={`
      text-xl font-mono font-bold
      ${isCritical ? 'text-red-400' : isUrgent ? 'text-orange-400' : 'text-white'}
    `}>
      {value}
    </div>
    <div className={`
      text-[8px] font-medium text-center
      ${isCritical ? 'text-red-500/70' : 'text-gray-500'}
    `}>
      {label}
    </div>
  </div>
);

export default CountdownTimer;
