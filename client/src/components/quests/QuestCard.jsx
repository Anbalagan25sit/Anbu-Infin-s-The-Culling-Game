import { motion, AnimatePresence } from 'framer-motion';
import { HiCheck, HiClock, HiLightningBolt, HiFire } from 'react-icons/hi';
import { RANKS, DIFFICULTY_XP, formatNumber } from '../../utils/constants';

const QuestCard = ({ 
  quest, 
  onComplete, 
  onSkip,
  isCompleting = false,
  showXPAnimation = false,
  xpGained = 0,
}) => {
  const difficultyColor = RANKS[quest.difficulty]?.color || '#6b7280';
  const xpReward = quest.baseXP || DIFFICULTY_XP[quest.difficulty];
  const isCompleted = quest.status === 'completed';
  const isSkipped = quest.status === 'skipped';
  const isPending = quest.status === 'pending';
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      className={`relative hunter-card p-4 transition-all duration-300 ${
        isCompleted ? 'border-green-500/50 bg-green-500/5' : ''
      } ${isCompleting ? 'animate-quest-complete' : ''}`}
    >
      {/* XP Float Animation */}
      <AnimatePresence>
        {showXPAnimation && (
          <motion.div
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 0, y: -60 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
            className="absolute top-0 right-4 pointer-events-none z-10"
          >
            <span className="text-2xl font-bold text-neon-blue text-glow-blue">
              +{xpGained} XP
            </span>
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="flex items-start gap-4">
        {/* Completion button / Status */}
        <motion.button
          whileHover={isPending ? { scale: 1.1 } : {}}
          whileTap={isPending ? { scale: 0.9 } : {}}
          onClick={() => isPending && onComplete(quest._id)}
          disabled={!isPending || isCompleting}
          className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
            isCompleted
              ? 'bg-green-500 text-white'
              : isSkipped
              ? 'bg-gray-600 text-gray-400'
              : 'bg-hunter-border hover:bg-neon-blue/20 hover:border-neon-blue border border-hunter-border cursor-pointer'
          }`}
        >
          {isCompleting ? (
            <div className="w-5 h-5 border-2 border-neon-blue border-t-transparent rounded-full animate-spin" />
          ) : isCompleted ? (
            <HiCheck className="w-6 h-6" />
          ) : (
            <span className="text-2xl">{quest.icon || '⚔️'}</span>
          )}
        </motion.button>
        
        {/* Quest info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className={`font-semibold ${isCompleted ? 'text-gray-500 line-through' : 'text-white'}`}>
                {quest.name}
              </h3>
              {quest.description && (
                <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">
                  {quest.description}
                </p>
              )}
            </div>
            
            {/* Difficulty badge */}
            <div 
              className="flex-shrink-0 px-2 py-1 rounded text-xs font-bold"
              style={{ 
                backgroundColor: `${difficultyColor}20`,
                color: difficultyColor,
                border: `1px solid ${difficultyColor}50`,
              }}
            >
              {quest.difficulty}-Rank
            </div>
          </div>
          
          {/* Stats row */}
          <div className="flex items-center gap-4 mt-3">
            {/* XP Reward */}
            <div className="flex items-center gap-1.5">
              <HiLightningBolt className="w-4 h-4 text-neon-blue" />
              <span className="text-sm text-neon-blue font-semibold">
                {isCompleted ? `+${quest.xpEarned}` : `${xpReward}`} XP
              </span>
            </div>
            
            {/* Streak bonus indicator */}
            {quest.habitStreak > 0 && (
              <div className="flex items-center gap-1.5">
                <HiFire className="w-4 h-4 text-orange-500" />
                <span className="text-sm text-orange-500">
                  {quest.habitStreak} streak
                </span>
              </div>
            )}
            
            {/* Streak multiplier */}
            {quest.streakMultiplier > 1 && isCompleted && (
              <div className="flex items-center gap-1">
                <span className="text-xs text-green-500">
                  ×{quest.streakMultiplier.toFixed(2)} bonus
                </span>
              </div>
            )}
          </div>
        </div>
        
        {/* Skip button (if pending and has grace tokens) */}
        {isPending && onSkip && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSkip(quest._id)}
            className="px-3 py-1.5 rounded-lg text-xs text-gray-500 hover:text-gray-300 hover:bg-hunter-border transition-colors"
          >
            Skip
          </motion.button>
        )}
      </div>
      
      {/* Completed time */}
      {isCompleted && quest.completedAt && (
        <div className="flex items-center gap-1 mt-3 text-xs text-gray-600">
          <HiClock className="w-3 h-3" />
          <span>
            Completed at {new Date(quest.completedAt).toLocaleTimeString()}
          </span>
        </div>
      )}
    </motion.div>
  );
};

export default QuestCard;
