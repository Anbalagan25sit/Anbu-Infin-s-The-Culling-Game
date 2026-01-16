import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiUserAdd, 
  HiUsers, 
  HiSearch, 
  HiCheck, 
  HiX, 
  HiClock,
  HiLightningBolt,
  HiFire,
  HiTrendingUp
} from 'react-icons/hi';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import useSocialStore from '../store/socialStore';
import useAuthStore from '../store/authStore';
import { RANKS, formatNumber, formatTimeAgo } from '../utils/constants';
import toast from 'react-hot-toast';

const Friends = () => {
  const { 
    friends, 
    friendRequests, 
    activity, 
    searchResults,
    isLoading,
    fetchFriends,
    fetchFriendRequests,
    fetchActivity,
    searchUsers,
    sendFriendRequest,
    respondToFriendRequest,
    removeFriend,
    fetchXPComparison
  } = useSocialStore();
  const { user } = useAuthStore();
  
  const [activeTab, setActiveTab] = useState('friends');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [comparisonData, setComparisonData] = useState(null);
  const [comparisonPeriod, setComparisonPeriod] = useState('week');
  
  useEffect(() => {
    fetchFriends();
    fetchFriendRequests();
    fetchActivity();
  }, [fetchFriends, fetchFriendRequests, fetchActivity]);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim()) {
        searchUsers(searchQuery);
      }
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchQuery, searchUsers]);
  
  useEffect(() => {
    if (selectedFriend) {
      loadComparisonData(selectedFriend._id);
    }
  }, [selectedFriend, comparisonPeriod]);
  
  const loadComparisonData = async (friendId) => {
    const data = await fetchXPComparison(friendId, comparisonPeriod);
    setComparisonData(data);
  };
  
  const handleSendRequest = async (userId) => {
    const result = await sendFriendRequest(userId);
    if (result.success) {
      toast.success('Friend request sent!');
    } else {
      toast.error(result.error || 'Failed to send request');
    }
  };
  
  const handleRespondRequest = async (requestId, accept) => {
    const result = await respondToFriendRequest(requestId, accept);
    if (result.success) {
      toast.success(accept ? 'Friend added!' : 'Request declined');
    } else {
      toast.error(result.error || 'Failed to respond');
    }
  };
  
  const handleRemoveFriend = async (friendId) => {
    if (!window.confirm('Remove this friend?')) return;
    
    const result = await removeFriend(friendId);
    if (result.success) {
      toast.success('Friend removed');
      if (selectedFriend?._id === friendId) {
        setSelectedFriend(null);
        setComparisonData(null);
      }
    } else {
      toast.error(result.error || 'Failed to remove friend');
    }
  };
  
  const pendingRequests = friendRequests.filter(r => r.status === 'pending');
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
            <HiUsers className="text-neon-purple" />
            Hunter Network
          </h1>
          <p className="text-gray-500 mt-1">
            Connect with fellow hunters • Compare progress
          </p>
        </div>
        
        {pendingRequests.length > 0 && (
          <div className="px-3 py-1.5 rounded-full bg-neon-purple/20 text-neon-purple text-sm font-semibold">
            {pendingRequests.length} pending request{pendingRequests.length > 1 ? 's' : ''}
          </div>
        )}
      </div>
      
      {/* Search bar */}
      <div className="relative">
        <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        <input
          type="text"
          placeholder="Search hunters by name or username..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input pl-12 w-full"
        />
        
        {/* Search results dropdown */}
        <AnimatePresence>
          {searchQuery && searchResults.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute z-10 w-full mt-2 bg-hunter-card border border-hunter-border rounded-xl shadow-xl overflow-hidden"
            >
              {searchResults.map((result) => {
                const rankData = RANKS[result.rank] || RANKS.E;
                const isFriend = friends.some(f => f._id === result._id);
                const isPending = friendRequests.some(
                  r => (r.from?._id === result._id || r.to?._id === result._id) && r.status === 'pending'
                );
                
                return (
                  <div
                    key={result._id}
                    className="flex items-center justify-between p-4 hover:bg-hunter-border/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-hunter-border flex items-center justify-center">
                        {result.avatar || '👤'}
                      </div>
                      <div>
                        <div className="font-bold text-white">{result.hunterName}</div>
                        <div 
                          className="text-xs font-semibold"
                          style={{ color: rankData.color }}
                        >
                          {result.rank}-Rank • Level {result.level}
                        </div>
                      </div>
                    </div>
                    
                    {isFriend ? (
                      <span className="text-sm text-green-500 flex items-center gap-1">
                        <HiCheck /> Friends
                      </span>
                    ) : isPending ? (
                      <span className="text-sm text-amber-500 flex items-center gap-1">
                        <HiClock /> Pending
                      </span>
                    ) : result._id !== user?._id ? (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleSendRequest(result._id)}
                        className="btn-primary py-1.5 px-3 text-sm flex items-center gap-1"
                      >
                        <HiUserAdd className="w-4 h-4" />
                        Add
                      </motion.button>
                    ) : null}
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { key: 'friends', label: 'Friends', icon: HiUsers, count: friends.length },
          { key: 'requests', label: 'Requests', icon: HiUserAdd, count: pendingRequests.length },
          { key: 'activity', label: 'Activity', icon: HiTrendingUp },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
              activeTab === tab.key
                ? 'bg-neon-purple/20 text-neon-purple border border-neon-purple'
                : 'bg-hunter-card text-gray-400 hover:text-white border border-transparent'
            }`}
          >
            <tab.icon className="w-5 h-5" />
            {tab.label}
            {tab.count > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-hunter-border text-xs">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-4">
          {activeTab === 'friends' && (
            <>
              {friends.length === 0 ? (
                <div className="hunter-card p-12 text-center">
                  <div className="text-6xl mb-4">🤝</div>
                  <h3 className="text-xl font-bold text-white mb-2">No friends yet</h3>
                  <p className="text-gray-400">Search for hunters to add them as friends</p>
                </div>
              ) : (
                <div className="grid gap-3">
                  {friends.map((friend) => {
                    const rankData = RANKS[friend.rank] || RANKS.E;
                    
                    return (
                      <motion.div
                        key={friend._id}
                        layout
                        className={`hunter-card p-4 cursor-pointer transition-all ${
                          selectedFriend?._id === friend._id
                            ? 'border-neon-purple'
                            : 'hover:border-hunter-border'
                        }`}
                        onClick={() => setSelectedFriend(friend)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <div className="w-12 h-12 rounded-full bg-hunter-border flex items-center justify-center text-xl">
                                {friend.avatar || '👤'}
                              </div>
                              {/* Online indicator could go here */}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-white">{friend.hunterName}</span>
                                {friend.title && (
                                  <span className="text-xs px-2 py-0.5 rounded bg-neon-purple/20 text-neon-purple">
                                    {friend.title}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-3 mt-0.5">
                                <span 
                                  className="text-xs font-semibold"
                                  style={{ color: rankData.color }}
                                >
                                  {friend.rank}-Rank • Lv.{friend.level}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="flex items-center gap-1 text-neon-blue">
                                <HiLightningBolt className="w-4 h-4" />
                                <span className="font-bold">{formatNumber(friend.totalXP || 0)}</span>
                              </div>
                              <div className="flex items-center gap-1 text-orange-500 text-sm">
                                <HiFire className="w-3 h-3" />
                                <span>{friend.streaks?.current || 0}</span>
                              </div>
                            </div>
                            
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveFriend(friend._id);
                              }}
                              className="p-2 rounded-lg hover:bg-red-500/20 text-gray-500 hover:text-red-500 transition-colors"
                            >
                              <HiX className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </>
          )}
          
          {activeTab === 'requests' && (
            <>
              {pendingRequests.length === 0 ? (
                <div className="hunter-card p-12 text-center">
                  <div className="text-6xl mb-4">📬</div>
                  <h3 className="text-xl font-bold text-white mb-2">No pending requests</h3>
                  <p className="text-gray-400">Friend requests will appear here</p>
                </div>
              ) : (
                <div className="grid gap-3">
                  {pendingRequests.map((request) => {
                    const sender = request.from;
                    const rankData = RANKS[sender?.rank] || RANKS.E;
                    
                    return (
                      <motion.div
                        key={request._id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="hunter-card p-4"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-hunter-border flex items-center justify-center text-xl">
                              {sender?.avatar || '👤'}
                            </div>
                            <div>
                              <div className="font-bold text-white">{sender?.hunterName}</div>
                              <div 
                                className="text-xs font-semibold"
                                style={{ color: rankData.color }}
                              >
                                {sender?.rank}-Rank • Lv.{sender?.level}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex gap-2">
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleRespondRequest(request._id, true)}
                              className="p-2 rounded-lg bg-green-500/20 text-green-500 hover:bg-green-500/30"
                            >
                              <HiCheck className="w-5 h-5" />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleRespondRequest(request._id, false)}
                              className="p-2 rounded-lg bg-red-500/20 text-red-500 hover:bg-red-500/30"
                            >
                              <HiX className="w-5 h-5" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </>
          )}
          
          {activeTab === 'activity' && (
            <>
              {activity.length === 0 ? (
                <div className="hunter-card p-12 text-center">
                  <div className="text-6xl mb-4">📰</div>
                  <h3 className="text-xl font-bold text-white mb-2">No activity yet</h3>
                  <p className="text-gray-400">Friend activity will appear here</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activity.map((item) => {
                    const rankData = RANKS[item.user?.rank] || RANKS.E;
                    
                    return (
                      <motion.div
                        key={item._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="hunter-card p-4"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-hunter-border flex items-center justify-center">
                            {item.user?.avatar || '👤'}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-white">
                                {item.user?.hunterName}
                              </span>
                              <span className="text-gray-400">
                                {item.type === 'levelUp' && `reached Level ${item.data?.level}`}
                                {item.type === 'rankUp' && `advanced to ${item.data?.rank}-Rank`}
                                {item.type === 'questComplete' && `completed "${item.data?.questName}"`}
                                {item.type === 'titleUnlock' && `earned "${item.data?.title}"`}
                                {item.type === 'streakMilestone' && `hit a ${item.data?.days} day streak!`}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-xs text-gray-600">
                                {formatTimeAgo(item.createdAt)}
                              </span>
                              {item.xpGained && (
                                <span className="text-xs text-neon-blue flex items-center gap-1">
                                  <HiLightningBolt className="w-3 h-3" />
                                  +{item.xpGained} XP
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div className="text-2xl">
                            {item.type === 'levelUp' && '⬆️'}
                            {item.type === 'rankUp' && '🎖️'}
                            {item.type === 'questComplete' && '✅'}
                            {item.type === 'titleUnlock' && '🏆'}
                            {item.type === 'streakMilestone' && '🔥'}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
        
        {/* XP Comparison sidebar */}
        <div className="space-y-4">
          <div className="hunter-card p-5">
            <h3 className="text-lg font-bold text-white mb-4">XP Comparison</h3>
            
            {selectedFriend ? (
              <>
                {/* Period selector */}
                <div className="flex gap-2 mb-4">
                  {['week', 'month', 'all'].map((period) => (
                    <button
                      key={period}
                      onClick={() => setComparisonPeriod(period)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${
                        comparisonPeriod === period
                          ? 'bg-neon-blue/20 text-neon-blue'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {period === 'all' ? 'All Time' : period}
                    </button>
                  ))}
                </div>
                
                {/* Comparison chart */}
                {comparisonData ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={comparisonData.chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1a1f2e" />
                        <XAxis 
                          dataKey="date" 
                          stroke="#64748b" 
                          tick={{ fontSize: 10 }}
                        />
                        <YAxis 
                          stroke="#64748b" 
                          tick={{ fontSize: 10 }}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0f1119',
                            border: '1px solid #1a1f2e',
                            borderRadius: '8px',
                          }}
                          labelStyle={{ color: '#fff' }}
                        />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="you" 
                          stroke="#0ea5e9" 
                          strokeWidth={2}
                          dot={{ fill: '#0ea5e9', strokeWidth: 0 }}
                          name="You"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="friend" 
                          stroke="#a855f7" 
                          strokeWidth={2}
                          dot={{ fill: '#a855f7', strokeWidth: 0 }}
                          name={selectedFriend.hunterName}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-64 flex items-center justify-center">
                    <div className="loader" />
                  </div>
                )}
                
                {/* Stats comparison */}
                {comparisonData && (
                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <div className="p-3 rounded-lg bg-neon-blue/10 border border-neon-blue/30">
                      <div className="text-xs text-gray-400 mb-1">Your Total</div>
                      <div className="text-lg font-bold text-neon-blue">
                        {formatNumber(comparisonData.yourTotal || 0)} XP
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-neon-purple/10 border border-neon-purple/30">
                      <div className="text-xs text-gray-400 mb-1">{selectedFriend.hunterName}</div>
                      <div className="text-lg font-bold text-neon-purple">
                        {formatNumber(comparisonData.friendTotal || 0)} XP
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-3">📊</div>
                <p className="text-gray-400 text-sm">
                  Select a friend to compare XP progress
                </p>
              </div>
            )}
          </div>
          
          {/* Quick stats */}
          <div className="hunter-card p-5">
            <h3 className="font-bold text-white mb-3">Your Stats</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Total XP</span>
                <span className="font-bold text-neon-blue">{formatNumber(user?.totalXP || 0)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Current Streak</span>
                <span className="font-bold text-orange-500">{user?.streaks?.current || 0} days</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Best Streak</span>
                <span className="font-bold text-amber-500">{user?.streaks?.longest || 0} days</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Friends</span>
                <span className="font-bold text-neon-purple">{friends.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Friends;
