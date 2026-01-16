import { motion } from 'framer-motion';
import { HiFire, HiBell, HiSparkles } from 'react-icons/hi';
import useAuthStore from '../../store/authStore';
import XPBar from '../ui/XPBar';
import { RANKS, formatNumber } from '../../utils/constants';

const TopBar = () => {
  const { user } = useAuthStore();
  
  if (!user) return null;
  
  const rankData = RANKS[user.rank] || RANKS.E;
  const userAvatar = user?.avatarUrl || localStorage.getItem(`avatar_${user?._id}`) || null;
  
  return (
    <header className="sticky top-0 z-40 bg-hunter-dark/80 backdrop-blur-lg border-b border-hunter-border">
      <div className="flex items-center justify-between px-6 py-3">
        {/* Left side - XP Progress */}
        <div className="flex items-center gap-6 flex-1">
          {/* User Avatar & Level */}
          <div className="flex items-center gap-3">
            <div className={`relative w-12 h-12 rounded-xl overflow-hidden shadow-lg ${rankData.glowClass || ''}`} style={{ border: `2px solid ${rankData.color}` }}>
              {userAvatar ? (
                <img src={userAvatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <img src="/app-icon.png" alt="Default Avatar" className="w-full h-full object-cover" />
              )}
              {/* Level badge */}
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-hunter-dark border border-hunter-border flex items-center justify-center">
                <span className="text-[10px] font-bold text-white">{user.level}</span>
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider">Sorcerer</p>
              <p className={`font-semibold ${rankData.textClass}`}>{rankData.shortName}</p>
            </div>
          </div>
          
          {/* XP Bar */}
          <div className="flex-1 max-w-md">
            <XPBar 
              currentXP={user.totalXP}
              showDetails
            />
          </div>
        </div>
        
        {/* Right side - Stats */}
        <div className="flex items-center gap-4">
          {/* Streak */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500/10 border border-orange-500/30"
          >
            <HiFire className="w-5 h-5 text-orange-500" />
            <div>
              <p className="text-xs text-gray-500">Streak</p>
              <p className="font-bold text-orange-500">{user.currentStreak} days</p>
            </div>
          </motion.div>
          
          {/* Cursed Energy */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30"
          >
            <HiSparkles className="w-5 h-5 text-red-500" />
            <div>
              <p className="text-xs text-gray-500">Cursed Energy</p>
              <p className="font-bold text-red-500">{formatNumber(user.totalXP)} CE</p>
            </div>
          </motion.div>
          
          {/* Notifications */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="relative p-2 rounded-lg bg-hunter-card border border-hunter-border hover:border-neon-purple/50 transition-colors"
          >
            <HiBell className="w-6 h-6 text-gray-400" />
            {/* Notification badge */}
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </motion.button>
          
          {/* Avatar */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className={`w-10 h-10 rounded-full ${rankData.bgClass} flex items-center justify-center cursor-pointer overflow-hidden ${
              user.rank === 'NATIONAL' ? 'rainbow-glow' : ''
            }`}
          >
            {userAvatar ? (
              <img src={userAvatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <img src="/app-icon.png" alt="Default Avatar" className="w-full h-full object-cover" />
            )}
          </motion.div>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
