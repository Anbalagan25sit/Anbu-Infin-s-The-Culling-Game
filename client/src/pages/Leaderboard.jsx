import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiTrendingUp, 
  HiTrendingDown, 
  HiMinus, 
  HiFire,
  HiLightningBolt,
  HiChevronLeft,
  HiChevronRight,
  HiRefresh
} from 'react-icons/hi';
import { GiCrown } from 'react-icons/gi';
import useSocialStore from '../store/socialStore';
import useAuthStore from '../store/authStore';
import { RANKS, LEAGUE_TIERS, formatNumber } from '../utils/constants';
import TournamentCountdown, { getNextTournamentReset } from '../components/ui/TournamentCountdown';


const Leaderboard = () => {
  const { leaderboard, leaderboardMeta, isLoading, fetchLeaderboard } = useSocialStore();
  const { user } = useAuthStore();
  const [leagueFilter, setLeagueFilter] = useState('all');
  const [page, setPage] = useState(1);
  
  useEffect(() => {
    fetchLeaderboard({ 
      page, 
      limit: 20,
      league: leagueFilter !== 'all' ? leagueFilter : undefined 
    });
  }, [fetchLeaderboard, page, leagueFilter]);
  
  const getUserLeagueTier = (totalXP) => {
    const entries = Object.entries(LEAGUE_TIERS).reverse();
    for (const [key, tier] of entries) {
      if (totalXP >= tier.minXP) {
        return { key, ...tier };
      }
    }
    return { key: 'bronze', ...LEAGUE_TIERS.bronze };
  };
  
  const userLeague = user ? getUserLeagueTier(user.totalXP) : null;
  
  const getPositionChange = (entry) => {
    if (!entry.previousPosition) return null;
    const change = entry.previousPosition - entry.position;
    if (change > 0) return { direction: 'up', value: change };
    if (change < 0) return { direction: 'down', value: Math.abs(change) };
    return { direction: 'same', value: 0 };
  };
  
  const getRankBadge = (position) => {
    if (position === 1) return { icon: '🥇', color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
    if (position === 2) return { icon: '🥈', color: 'text-gray-300', bg: 'bg-gray-400/20' };
    if (position === 3) return { icon: '🥉', color: 'text-orange-400', bg: 'bg-orange-500/20' };
    return null;
  };
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
            <GiCrown className="text-yellow-500" />
            Leaderboard
          </h1>
          <p className="text-gray-500 mt-1">
            Weekly rankings • Compete with fellow hunters
          </p>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => fetchLeaderboard({ page, limit: 20 })}
          disabled={isLoading}
          className="btn-secondary flex items-center gap-2"
        >
          <HiRefresh className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </motion.button>
      </div>
      
      {/* Weekly reset countdown - ANIME STYLE */}
      <TournamentCountdown
        targetTime={getNextTournamentReset()}
        title="THE CULLING GAME"
        subtitle="TOURNAMENT RESET"
        alwaysShow={true}
      />
      
      {/* Your position card */}
      {userLeague && (
        <div className="hunter-card p-5" style={{ borderColor: userLeague.color }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div 
                className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl"
                style={{ backgroundColor: `${userLeague.color}20` }}
              >
                {userLeague.icon}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-white">{user.hunterName}</h3>
                  <span 
                    className="px-2 py-0.5 rounded text-xs font-bold"
                    style={{ backgroundColor: `${userLeague.color}30`, color: userLeague.color }}
                  >
                    {userLeague.label} League
                  </span>
                </div>
                <div className="flex items-center gap-4 mt-1 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <HiLightningBolt className="text-neon-blue" />
                    {formatNumber(user.weeklyXP || 0)} weekly XP
                  </span>
                  <span className="flex items-center gap-1">
                    <HiFire className="text-orange-500" />
                    {user.streaks?.current || 0} day streak
                  </span>
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-3xl font-display font-bold text-white">
                #{leaderboardMeta?.userPosition || '?'}
              </div>
              <div className="text-sm text-gray-500">Your Rank</div>
            </div>
          </div>
          
          {/* Progress to next league */}
          {userLeague.key !== 'grandmaster' && (
            <div className="mt-4 pt-4 border-t border-hunter-border">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-gray-400">Progress to {LEAGUE_TIERS[
                  Object.keys(LEAGUE_TIERS)[Object.keys(LEAGUE_TIERS).indexOf(userLeague.key) + 1]
                ]?.label || 'Next'}</span>
                <span className="text-white font-semibold">
                  {formatNumber(user.totalXP)} / {formatNumber(
                    LEAGUE_TIERS[Object.keys(LEAGUE_TIERS)[Object.keys(LEAGUE_TIERS).indexOf(userLeague.key) + 1]]?.minXP || 0
                  )} XP
                </span>
              </div>
              <div className="w-full h-2 bg-hunter-border rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ 
                    width: `${Math.min(100, (user.totalXP - userLeague.minXP) / 
                      ((LEAGUE_TIERS[Object.keys(LEAGUE_TIERS)[Object.keys(LEAGUE_TIERS).indexOf(userLeague.key) + 1]]?.minXP || user.totalXP + 1000) - userLeague.minXP) * 100
                    )}%` 
                  }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: userLeague.color }}
                />
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* League filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => { setLeagueFilter('all'); setPage(1); }}
          className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
            leagueFilter === 'all'
              ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue'
              : 'bg-hunter-card text-gray-400 hover:text-white border border-transparent'
          }`}
        >
          All Leagues
        </button>
        {Object.entries(LEAGUE_TIERS).map(([key, tier]) => (
          <button
            key={key}
            onClick={() => { setLeagueFilter(key); setPage(1); }}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
              leagueFilter === key
                ? 'bg-opacity-20 border'
                : 'bg-hunter-card text-gray-400 hover:text-white border border-transparent'
            }`}
            style={leagueFilter === key ? { 
              backgroundColor: `${tier.color}20`, 
              color: tier.color,
              borderColor: tier.color 
            } : {}}
          >
            <span>{tier.icon}</span>
            {tier.label}
          </button>
        ))}
      </div>
      
      {/* Leaderboard table */}
      <div className="hunter-card overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex items-center justify-center">
            <div className="loader" />
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-xl font-bold text-white mb-2">No hunters yet</h3>
            <p className="text-gray-400">Be the first to climb the ranks!</p>
          </div>
        ) : (
          <>
            {/* Table header */}
            <div className="grid grid-cols-12 gap-4 p-4 bg-hunter-border/50 text-sm font-semibold text-gray-400">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-5">Hunter</div>
              <div className="col-span-2 text-center">Level</div>
              <div className="col-span-2 text-center">Weekly XP</div>
              <div className="col-span-2 text-center">Trend</div>
            </div>
            
            {/* Table rows */}
            <AnimatePresence>
              {leaderboard.map((entry, index) => {
                const rankData = RANKS[entry.user?.rank] || RANKS.E;
                const posChange = getPositionChange(entry);
                const badge = getRankBadge(entry.position);
                const isCurrentUser = entry.user?._id === user?._id;
                
                return (
                  <motion.div
                    key={entry._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.03 }}
                    className={`grid grid-cols-12 gap-4 p-4 items-center border-b border-hunter-border/50 hover:bg-hunter-border/30 transition-colors ${
                      isCurrentUser ? 'bg-neon-blue/10' : ''
                    }`}
                  >
                    {/* Position */}
                    <div className="col-span-1 text-center">
                      {badge ? (
                        <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${badge.bg}`}>
                          <span className="text-lg">{badge.icon}</span>
                        </div>
                      ) : (
                        <span className="text-lg font-bold text-gray-400">{entry.position}</span>
                      )}
                    </div>
                    
                    {/* User info */}
                    <div className="col-span-5 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-hunter-border flex items-center justify-center text-lg">
                        {entry.user?.avatar || '👤'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${isCurrentUser ? 'text-neon-blue' : 'text-white'}`}>
                            {entry.user?.hunterName || 'Unknown'}
                          </span>
                          {entry.user?.title && (
                            <span className="text-xs px-2 py-0.5 rounded bg-neon-purple/20 text-neon-purple">
                              {entry.user.title}
                            </span>
                          )}
                        </div>
                        <div 
                          className="text-xs font-semibold"
                          style={{ color: rankData.color }}
                        >
                          {entry.user?.rank || 'E'}-Rank Hunter
                        </div>
                      </div>
                    </div>
                    
                    {/* Level */}
                    <div className="col-span-2 text-center">
                      <span className="text-lg font-bold text-white">
                        Lv.{entry.user?.level || 1}
                      </span>
                    </div>
                    
                    {/* Weekly XP */}
                    <div className="col-span-2 text-center">
                      <span className="text-neon-blue font-bold">
                        {formatNumber(entry.weeklyXP || 0)}
                      </span>
                    </div>
                    
                    {/* Trend */}
                    <div className="col-span-2 flex items-center justify-center">
                      {posChange ? (
                        posChange.direction === 'up' ? (
                          <div className="flex items-center gap-1 text-green-500">
                            <HiTrendingUp className="w-5 h-5" />
                            <span className="text-sm font-semibold">+{posChange.value}</span>
                          </div>
                        ) : posChange.direction === 'down' ? (
                          <div className="flex items-center gap-1 text-red-500">
                            <HiTrendingDown className="w-5 h-5" />
                            <span className="text-sm font-semibold">-{posChange.value}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-gray-500">
                            <HiMinus className="w-5 h-5" />
                            <span className="text-sm">—</span>
                          </div>
                        )
                      ) : (
                        <span className="text-xs text-gray-600">NEW</span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            
            {/* Pagination */}
            {leaderboardMeta && leaderboardMeta.totalPages > 1 && (
              <div className="flex items-center justify-between p-4 bg-hunter-border/30">
                <span className="text-sm text-gray-400">
                  Showing {((page - 1) * 20) + 1}-{Math.min(page * 20, leaderboardMeta.total)} of {leaderboardMeta.total}
                </span>
                
                <div className="flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-2 rounded-lg bg-hunter-card text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <HiChevronLeft className="w-5 h-5" />
                  </motion.button>
                  
                  <div className="flex items-center gap-1 px-3">
                    {Array.from({ length: Math.min(5, leaderboardMeta.totalPages) }, (_, i) => {
                      let pageNum;
                      if (leaderboardMeta.totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (page <= 3) {
                        pageNum = i + 1;
                      } else if (page >= leaderboardMeta.totalPages - 2) {
                        pageNum = leaderboardMeta.totalPages - 4 + i;
                      } else {
                        pageNum = page - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`w-8 h-8 rounded-lg font-semibold transition-all ${
                            page === pageNum
                              ? 'bg-neon-blue text-white'
                              : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setPage(p => Math.min(leaderboardMeta.totalPages, p + 1))}
                    disabled={page === leaderboardMeta.totalPages}
                    className="p-2 rounded-lg bg-hunter-card text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <HiChevronRight className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      
      {/* League tiers info */}
      <div className="hunter-card p-5">
        <h3 className="text-lg font-bold text-white mb-4">League Tiers</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {Object.entries(LEAGUE_TIERS).map(([key, tier]) => (
            <div 
              key={key}
              className="p-3 rounded-lg border text-center"
              style={{ 
                borderColor: `${tier.color}40`,
                backgroundColor: `${tier.color}10` 
              }}
            >
              <div className="text-2xl mb-1">{tier.icon}</div>
              <div className="font-bold text-white text-sm">{tier.label}</div>
              <div className="text-xs text-gray-400 mt-1">
                {formatNumber(tier.minXP)}+ XP
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
