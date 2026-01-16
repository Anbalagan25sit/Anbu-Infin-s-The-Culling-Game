import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiLightningBolt, HiCheck, HiClock, HiFire } from 'react-icons/hi';
import useQuestStore from '../store/questStore';
import useAuthStore from '../store/authStore';
import useUIStore from '../store/uiStore';
import QuestCard from '../components/quests/QuestCard';
import { formatNumber } from '../utils/constants';
import toast from 'react-hot-toast';

const Quests = () => {
  const { 
    quests, 
    stats, 
    isLoading, 
    fetchTodayQuests, 
    completeQuest, 
    skipQuest,
    xpGainAnimation,
    completingQuestId,
  } = useQuestStore();
  const { user, updateUserStats } = useAuthStore();
  const { setLevelUp, setRankUp, setTitleUnlock } = useUIStore();
  
  useEffect(() => {
    fetchTodayQuests();
  }, [fetchTodayQuests]);
  
  const handleCompleteQuest = async (questId) => {
    const result = await completeQuest(questId);
    
    if (result.success) {
      // Update user stats
      if (result.user) {
        updateUserStats(result.user);
      }
      
      // Trigger level up animation
      if (result.levelUp) {
        setLevelUp(result.levelUp);
      }
      
      // Trigger rank up animation
      if (result.rankUp) {
        setRankUp(result.rankUp);
      }
      
      // Trigger title unlock
      if (result.newTitles) {
        setTitleUnlock(result.newTitles);
      }
      
      toast.success(`+${result.xpGained.total} XP!`, {
        icon: '⚡',
        duration: 2000,
      });
    } else {
      toast.error(result.error || 'Failed to complete quest');
    }
  };
  
  const handleSkipQuest = async (questId) => {
    if (user?.graceTokens < 1) {
      toast.error('No grace tokens available!');
      return;
    }
    
    const result = await skipQuest(questId);
    
    if (result.success) {
      toast.success(`Quest skipped. ${result.graceTokensRemaining} tokens remaining.`);
    } else {
      toast.error(result.error || 'Failed to skip quest');
    }
  };
  
  const pendingQuests = quests.filter(q => q.status === 'pending');
  const completedQuests = quests.filter(q => q.status === 'completed');
  const skippedQuests = quests.filter(q => q.status === 'skipped');
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loader" />
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Daily Quests</h1>
          <p className="text-gray-500 mt-1">Complete quests to gain XP and level up</p>
        </div>
        
        {/* Stats */}
        <div className="flex gap-4">
          <div className="hunter-card px-4 py-2 flex items-center gap-2">
            <HiFire className="w-5 h-5 text-orange-500" />
            <span className="text-white font-bold">{user?.currentStreak || 0}</span>
            <span className="text-gray-500 text-sm">day streak</span>
          </div>
          <div className="hunter-card px-4 py-2 flex items-center gap-2">
            <span className="text-gray-500 text-sm">Grace:</span>
            <span className="text-neon-blue font-bold">{user?.graceTokens || 0}</span>
          </div>
        </div>
      </div>
      
      {/* Progress overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="hunter-card p-5 flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-neon-blue/20 flex items-center justify-center">
            <HiLightningBolt className="w-6 h-6 text-neon-blue" />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Total Quests</p>
            <p className="text-2xl font-bold text-white">{stats.total}</p>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="hunter-card p-5 flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
            <HiClock className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Pending</p>
            <p className="text-2xl font-bold text-amber-500">{stats.pending}</p>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="hunter-card p-5 flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
            <HiCheck className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Completed</p>
            <p className="text-2xl font-bold text-green-500">{stats.completed}</p>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="hunter-card p-5 flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-neon-purple/20 flex items-center justify-center">
            <HiLightningBolt className="w-6 h-6 text-neon-purple" />
          </div>
          <div>
            <p className="text-gray-400 text-sm">XP Today</p>
            <p className="text-2xl font-bold text-neon-purple">{formatNumber(stats.xpEarnedToday)}</p>
          </div>
        </motion.div>
      </div>
      
      {/* Progress bar */}
      <div className="hunter-card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-400">Daily Progress</span>
          <span className="text-neon-blue font-mono">
            {stats.progress.toFixed(0)}%
          </span>
        </div>
        <div className="w-full h-4 bg-hunter-border rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.progress}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-green-500 via-neon-blue to-neon-purple rounded-full relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
          </motion.div>
        </div>
      </div>
      
      {/* Quest sections */}
      <div className="space-y-8">
        {/* Pending Quests */}
        {pendingQuests.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <HiClock className="w-5 h-5 text-amber-500" />
              Pending ({pendingQuests.length})
            </h2>
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {pendingQuests.map((quest, index) => (
                  <motion.div
                    key={quest._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <QuestCard
                      quest={quest}
                      onComplete={handleCompleteQuest}
                      onSkip={user?.graceTokens > 0 ? handleSkipQuest : null}
                      isCompleting={completingQuestId === quest._id}
                      showXPAnimation={xpGainAnimation?.questId === quest._id}
                      xpGained={xpGainAnimation?.xp}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </section>
        )}
        
        {/* Completed Quests */}
        {completedQuests.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <HiCheck className="w-5 h-5 text-green-500" />
              Completed ({completedQuests.length})
            </h2>
            <div className="space-y-3 opacity-75">
              {completedQuests.map((quest, index) => (
                <motion.div
                  key={quest._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <QuestCard quest={quest} />
                </motion.div>
              ))}
            </div>
          </section>
        )}
        
        {/* Empty state */}
        {quests.length === 0 && (
          <div className="hunter-card p-12 text-center">
            <div className="text-6xl mb-4">⚔️</div>
            <h3 className="text-xl font-bold text-white mb-2">No Quests Today</h3>
            <p className="text-gray-400 mb-6">
              Create habits to generate daily quests
            </p>
            <a href="/habits" className="btn-primary">
              Create Your First Quest
            </a>
          </div>
        )}
        
        {/* All complete state */}
        {quests.length > 0 && pendingQuests.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="hunter-card p-12 text-center border-green-500/50"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-6xl mb-4"
            >
              🏆
            </motion.div>
            <h3 className="text-2xl font-bold text-green-500 mb-2">All Quests Complete!</h3>
            <p className="text-gray-400">
              Outstanding work, Hunter! You've completed all quests for today.
            </p>
            <p className="text-neon-blue mt-4 font-bold">
              +{formatNumber(stats.xpEarnedToday)} XP earned
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Quests;
