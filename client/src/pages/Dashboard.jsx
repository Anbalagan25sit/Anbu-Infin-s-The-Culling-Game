import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  HiLightningBolt, 
  HiFire, 
  HiChartBar, 
  HiTrendingUp,
  HiStar,
  HiShieldExclamation,
} from 'react-icons/hi';
import useAuthStore from '../store/authStore';
import useQuestStore from '../store/questStore';
import api from '../utils/api';
import { RANKS, formatNumber } from '../utils/constants';
import XPBar from '../components/ui/XPBar';
import QuestCard from '../components/quests/QuestCard';
import CountdownTimer from '../components/ui/CountdownTimer';
import TournamentCountdown, { getNextTournamentReset } from '../components/ui/TournamentCountdown';
import ProfileAvatarUpload from '../components/ui/ProfileAvatarUpload';

// Helper to get end of day (midnight)
const getEndOfDay = () => {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return end;
};

const Dashboard = () => {
  const { user, updateUserStats } = useAuthStore();
  const { quests, stats, fetchTodayQuests, completeQuest, xpGainAnimation, completingQuestId } = useQuestStore();
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const loadDashboard = async () => {
      setIsLoading(true);
      try {
        const [dashboardRes] = await Promise.all([
          api.get('/stats/dashboard'),
          fetchTodayQuests(),
        ]);
        setDashboard(dashboardRes.data.dashboard);
      } catch (error) {
        console.error('Failed to load dashboard:', error);
      }
      setIsLoading(false);
    };
    
    loadDashboard();
  }, [fetchTodayQuests]);
  
  const handleCompleteQuest = async (questId) => {
    const result = await completeQuest(questId);
    if (result.success && result.user) {
      updateUserStats(result.user);
    }
  };
  
  if (isLoading || !dashboard) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loader" />
      </div>
    );
  }
  
  const rankData = RANKS[user?.rank] || RANKS.E;
  const pendingQuests = quests.filter(q => q.status === 'pending').slice(0, 3);
  
  return (
    <div className="space-y-6">
      {/* Tournament Reset Countdown - PROMINENT */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full"
      >
        <TournamentCountdown
          targetTime={getNextTournamentReset()}
          title="THE CULLING GAME"
          subtitle="TOURNAMENT RESET"
          alwaysShow={true}
        />
      </motion.div>

      {/* Welcome header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Profile Avatar Upload */}
          <ProfileAvatarUpload size="lg" />
          
          <div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-3xl font-display font-bold text-white"
            >
              Welcome back, <span className={rankData.textClass}>{user?.hunterName}</span>
            </motion.h1>
            <p className="text-gray-500 mt-1">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>
        
        {/* Quick stats */}
        <div className="flex items-center gap-4">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className={`px-4 py-2 rounded-xl ${rankData.bgClass}/20 border border-${rankData.textClass?.replace('text-', '')}/50`}
          >
            <span className={`font-bold text-lg ${rankData.textClass}`}>
              {rankData.shortName}
            </span>
          </motion.div>
        </div>
      </div>
      
      {/* Main stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Power Level */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="hunter-card p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-400 text-sm">Cursed Energy</span>
            <HiLightningBolt className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-3xl font-bold text-red-500" style={{ textShadow: '0 0 10px rgba(220, 38, 38, 0.5)' }}>
            {formatNumber(user?.totalXP || 0)}
          </p>
          <p className="text-sm text-gray-500 mt-1">Total CE</p>
        </motion.div>
        
        {/* Daily Streak */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="hunter-card p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-400 text-sm">Daily Streak</span>
            <HiFire className="w-5 h-5 text-orange-500" />
          </div>
          <p className="text-3xl font-bold text-orange-500">
            {user?.currentStreak || 0}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {user?.currentStreak > 0 
              ? `×${(1 + user.currentStreak * 0.05).toFixed(2)} CE Bonus`
              : 'Start a streak!'}
          </p>
        </motion.div>
        
        {/* Level Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="hunter-card p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-400 text-sm">Level Progress</span>
            <HiTrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-white">
            Lv. {user?.level || 1}
          </p>
          <div className="mt-2">
            <XPBar currentXP={user?.totalXP || 0} size="sm" />
          </div>
        </motion.div>
        
        {/* Weekly League */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="hunter-card p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-400 text-sm">Weekly League</span>
            <HiChartBar className="w-5 h-5 text-neon-purple" />
          </div>
          <p className="text-2xl font-bold text-neon-purple">
            {user?.currentLeague || 'Bronze'}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {formatNumber(user?.weeklyXP || 0)} CE this week
          </p>
        </motion.div>
      </div>
      
      {/* Two column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Progress */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-bold text-white">Today's Quests</h2>
            <Link to="/quests" className="text-neon-blue hover:underline text-sm">
              View All →
            </Link>
          </div>
          
          {/* Progress bar */}
          <div className="hunter-card p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400">Daily Progress</span>
              <span className="text-neon-blue font-bold">
                {stats.completed}/{stats.total} Quests
              </span>
            </div>
            <div className="w-full h-3 bg-hunter-border rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.progress}%` }}
                transition={{ duration: 1 }}
                className="h-full bg-gradient-to-r from-green-500 to-neon-blue rounded-full"
              />
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {stats.xpEarnedToday > 0 && `+${formatNumber(stats.xpEarnedToday)} CE earned today`}
            </p>
          </div>
          
          {/* Pending quests */}
          <div className="space-y-3">
            {pendingQuests.length > 0 ? (
              pendingQuests.map((quest) => (
                <QuestCard
                  key={quest._id}
                  quest={quest}
                  onComplete={handleCompleteQuest}
                  isCompleting={completingQuestId === quest._id}
                  showXPAnimation={xpGainAnimation?.questId === quest._id}
                  xpGained={xpGainAnimation?.xp}
                />
              ))
            ) : (
              <div className="hunter-card p-8 text-center">
                <HiStar className="w-12 h-12 text-neon-gold mx-auto mb-3" />
                <p className="text-gray-400">All quests completed! Great work, Sorcerer!</p>
              </div>
            )}
          </div>
        </div>
        
        {/* Side panel */}
        <div className="space-y-4">
          {/* Daily Quest Expiration Timer */}
          <div className="hunter-card p-5">
            <h3 className="font-bold text-white mb-3 flex items-center gap-2">
              <HiFire className="w-5 h-5 text-orange-500" />
              Daily Quests Reset
            </h3>
            <CountdownTimer 
              targetDate={getEndOfDay()}
              label="Quests reset in"
            />
          </div>
          
          {/* Player Stats */}
          <div className="hunter-card p-5">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <HiShieldExclamation className="w-5 h-5 text-neon-purple" />
              Player Stats
            </h3>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Quests Completed</span>
                <span className="text-white font-bold">{user?.totalQuestsCompleted || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Longest Streak</span>
                <span className="text-orange-500 font-bold">{user?.longestStreak || 0} days</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Perfect Days</span>
                <span className="text-neon-gold font-bold">{dashboard.user?.perfectDays || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Grace Tokens</span>
                <span className="text-neon-blue font-bold">{user?.graceTokens || 0}</span>
              </div>
            </div>
          </div>
          
          {/* Active Buffs */}
          {dashboard.activeBuffs?.length > 0 && (
            <div className="hunter-card p-5">
              <h3 className="font-bold text-white mb-4">Active Buffs</h3>
              <div className="space-y-2">
                {dashboard.activeBuffs.map((buff) => (
                  <motion.div
                    key={buff.buffId}
                    animate={{ 
                      boxShadow: ['0 0 10px rgba(168, 85, 247, 0.3)', '0 0 20px rgba(168, 85, 247, 0.5)', '0 0 10px rgba(168, 85, 247, 0.3)'],
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="p-3 rounded-lg bg-neon-purple/10 border border-neon-purple/30"
                  >
                    <p className="font-semibold text-neon-purple">{buff.name}</p>
                    <p className="text-xs text-gray-400">{buff.description}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
          
          {/* Unlocked Titles */}
          <div className="hunter-card p-5">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <HiStar className="w-5 h-5 text-neon-gold" />
              Titles ({dashboard.titles?.length || 0})
            </h3>
            
            <div className="flex flex-wrap gap-2">
              {dashboard.titles?.slice(0, 6).map((title) => (
                <span
                  key={title.titleId}
                  className={`px-2 py-1 rounded text-xs ${
                    user?.activeTitle === title.titleId
                      ? 'bg-neon-gold/20 text-neon-gold border border-neon-gold/50'
                      : 'bg-hunter-border text-gray-400'
                  }`}
                >
                  {title.icon} {title.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
