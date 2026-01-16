import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiUser, 
  HiPencil, 
  HiCheck, 
  HiX, 
  HiLightningBolt,
  HiFire,
  HiCalendar,
  HiStar,
  HiClock,
  HiCheckCircle,
  HiShieldExclamation
} from 'react-icons/hi';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import useAuthStore from '../store/authStore';
import { RANKS, TITLES, formatNumber, formatTimeAgo } from '../utils/constants';
import toast from 'react-hot-toast';
import api from '../utils/api';
import ProfileAvatarUpload from '../components/ui/ProfileAvatarUpload';

const Profile = () => {
  const { user, updateProfile } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    hunterName: '',
    bio: '',
    avatar: '',
  });
  const [stats, setStats] = useState(null);
  const [xpHistory, setXPHistory] = useState([]);
  const [showTitleSelector, setShowTitleSelector] = useState(false);
  
  useEffect(() => {
    if (user) {
      setEditData({
        hunterName: user.hunterName || '',
        bio: user.bio || '',
        avatar: user.avatar || '',
      });
      fetchStats();
      fetchXPHistory();
    }
  }, [user]);
  
  const fetchStats = async () => {
    try {
      const response = await api.get('/stats/me');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };
  
  const fetchXPHistory = async () => {
    try {
      const response = await api.get('/stats/xp-history');
      setXPHistory(response.data);
    } catch (error) {
      console.error('Failed to fetch XP history:', error);
    }
  };
  
  const handleSave = async () => {
    const result = await updateProfile(editData);
    if (result.success) {
      toast.success('Profile updated!');
      setIsEditing(false);
    } else {
      toast.error(result.error || 'Failed to update profile');
    }
  };
  
  const handleSelectTitle = async (title) => {
    const result = await updateProfile({ title });
    if (result.success) {
      toast.success(`Title "${title}" equipped!`);
      setShowTitleSelector(false);
    } else {
      toast.error(result.error || 'Failed to equip title');
    }
  };
  
  if (!user) return null;
  
  const rankData = RANKS[user.rank] || RANKS.E;
  const unlockedTitles = user.titles || [];
  const activeBuff = user.shadowBuff;
  
  // Calculate XP progress percentage
  const currentLevelXP = Math.ceil(Math.pow(user.level / 0.3, 2));
  const nextLevelXP = Math.ceil(Math.pow((user.level + 1) / 0.3, 2));
  const xpProgress = ((user.totalXP - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100;
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
            <HiUser className="text-red-500" />
            Player Profile
          </h1>
          <p className="text-gray-500 mt-1">
            Manage your sorcerer identity and view your achievements
          </p>
        </div>
      </div>
      
      {/* Main profile card */}
      <div className="hunter-card p-6" style={{ borderColor: rankData.color }}>
        <div className="flex flex-col md:flex-row gap-6">
          {/* Avatar section */}
          <div className="flex flex-col items-center">
            <div className="relative mb-4">
              <ProfileAvatarUpload size="xl" />
              
              {/* Rank badge */}
              <div 
                className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shadow-lg text-white"
                style={{ backgroundColor: rankData.color }}
              >
                {rankData.symbol}
              </div>
            </div>
            
            <div 
              className="text-lg font-bold"
              style={{ color: rankData.color }}
            >
              {rankData.shortName}
            </div>
            <div className="text-sm text-gray-500">
              Lv. {user.level} Sorcerer
            </div>
          </div>
          
          {/* Info section */}
          <div className="flex-1 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                {isEditing ? (
                  <input
                    type="text"
                    value={editData.hunterName}
                    onChange={(e) => setEditData({ ...editData, hunterName: e.target.value })}
                    className="input text-2xl font-display font-bold mb-2"
                    placeholder="Player Name"
                  />
                ) : (
                  <h2 className="text-2xl font-display font-bold text-white mb-1">
                    {user.hunterName}
                  </h2>
                )}
                
                {/* Title */}
                <button
                  onClick={() => setShowTitleSelector(true)}
                  className="text-sm px-3 py-1 rounded-full bg-neon-purple/20 text-neon-purple hover:bg-neon-purple/30 transition-colors"
                >
                  {user.title || 'Select Title'} ✎
                </button>
              </div>
              
              <div>
                {isEditing ? (
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleSave}
                      className="p-2 rounded-lg bg-green-500/20 text-green-500 hover:bg-green-500/30"
                    >
                      <HiCheck className="w-5 h-5" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setIsEditing(false);
                        setEditData({
                          hunterName: user.hunterName || '',
                          bio: user.bio || '',
                          avatar: user.avatar || '',
                        });
                      }}
                      className="p-2 rounded-lg bg-red-500/20 text-red-500 hover:bg-red-500/30"
                    >
                      <HiX className="w-5 h-5" />
                    </motion.button>
                  </div>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsEditing(true)}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <HiPencil className="w-4 h-4" />
                    Edit
                  </motion.button>
                )}
              </div>
            </div>
            
            {/* Bio */}
            {isEditing ? (
              <textarea
                value={editData.bio}
                onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                className="input w-full h-24 resize-none"
                placeholder="Tell other sorcerers about yourself..."
                maxLength={200}
              />
            ) : (
              <p className="text-gray-400">
                {user.bio || 'No bio set. Click edit to add one!'}
              </p>
            )}
            
            {/* Quick stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-hunter-border">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-red-500 mb-1">
                  <HiLightningBolt className="w-5 h-5" />
                </div>
                <div className="text-xl font-bold text-white">{formatNumber(user.totalXP)}</div>
                <div className="text-xs text-gray-500">Cursed Energy</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-orange-500 mb-1">
                  <HiFire className="w-5 h-5" />
                </div>
                <div className="text-xl font-bold text-white">{user.streaks?.current || 0}</div>
                <div className="text-xs text-gray-500">Day Streak</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-amber-500 mb-1">
                  <HiStar className="w-5 h-5" />
                </div>
                <div className="text-xl font-bold text-white">{user.streaks?.longest || 0}</div>
                <div className="text-xs text-gray-500">Best Streak</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-neon-purple mb-1">
                  <HiCheckCircle className="w-5 h-5" />
                </div>
                <div className="text-xl font-bold text-white">{unlockedTitles.length}</div>
                <div className="text-xs text-gray-500">Titles</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* XP Progress */}
        <div className="mt-6 pt-6 border-t border-hunter-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400">Cursed Energy to Level {user.level + 1}</span>
            <span className="text-white font-semibold">
              {formatNumber(user.totalXP)} / {formatNumber(nextLevelXP)} CE
            </span>
          </div>
          <div className="w-full h-3 bg-hunter-border rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, xpProgress)}%` }}
              className="h-full rounded-full bg-gradient-to-r from-red-700 to-red-500"
              style={{ boxShadow: '0 0 10px rgba(220, 38, 38, 0.5)' }}
            />
          </div>
        </div>
      </div>
      
      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* XP History chart */}
        <div className="lg:col-span-2 hunter-card p-5">
          <h3 className="text-lg font-bold text-white mb-4">Cursed Energy History (30 days)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={xpHistory}>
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
                    border: '1px solid #dc2626',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#fff' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="xp" 
                  stroke="#dc2626" 
                  fill="url(#xpGradient)"
                  strokeWidth={2}
                />
                <defs>
                  <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#dc2626" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#dc2626" stopOpacity={0}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        {/* Active buff */}
        <div className="hunter-card p-5">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <HiShieldExclamation className="text-red-500" />
            Cursed Technique
          </h3>
          
          {activeBuff ? (
            <div 
              className="p-4 rounded-xl"
              style={{ backgroundColor: `${activeBuff.color || '#dc2626'}10` }}
            >
              <div className="text-3xl mb-2">{activeBuff.icon}</div>
              <div className="font-bold text-white">{activeBuff.name}</div>
              <div className="text-sm text-gray-400 mt-1">{activeBuff.description}</div>
              <div className="text-xs text-red-500 mt-3 flex items-center gap-1">
                <HiClock className="w-4 h-4" />
                Expires {formatTimeAgo(activeBuff.expiresAt)}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">☠️</div>
              <p className="text-gray-400 text-sm">No active technique</p>
              <p className="text-xs text-gray-600 mt-1">
                Complete quests to unlock cursed techniques!
              </p>
            </div>
          )}
        </div>
        
        {/* Detailed stats */}
        {stats && (
          <div className="hunter-card p-5">
            <h3 className="text-lg font-bold text-white mb-4">Quest Statistics</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Total Completions</span>
                <span className="font-bold text-white">{stats.totalCompletions || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">This Week</span>
                <span className="font-bold text-red-500">{stats.weeklyCompletions || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Avg. Daily CE</span>
                <span className="font-bold text-white">{formatNumber(stats.avgDailyXP || 0)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Perfect Days</span>
                <span className="font-bold text-amber-500">{stats.perfectDays || 0}</span>
              </div>
            </div>
          </div>
        )}
        
        {/* Account info */}
        <div className="hunter-card p-5">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <HiCalendar className="text-gray-400" />
            Account Info
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Email</span>
              <span className="text-white text-sm">{user.email}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Username</span>
              <span className="text-white">@{user.username}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Member Since</span>
              <span className="text-white text-sm">
                {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Titles collection */}
      <div className="hunter-card p-5">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <HiStar className="text-red-500" />
          Sorcerer Titles ({unlockedTitles.length}/{Object.keys(TITLES).length})
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {Object.entries(TITLES).map(([key, title]) => {
            const isUnlocked = unlockedTitles.includes(title.name);
            const isEquipped = user.title === title.name;
            
            return (
              <motion.div
                key={key}
                whileHover={isUnlocked ? { scale: 1.02 } : {}}
                className={`p-4 rounded-xl border transition-all ${
                  isUnlocked
                    ? isEquipped
                      ? 'border-neon-purple bg-neon-purple/10'
                      : 'border-hunter-border bg-hunter-card hover:border-neon-blue cursor-pointer'
                    : 'border-hunter-border/50 bg-hunter-dark/50 opacity-50'
                }`}
                onClick={() => isUnlocked && !isEquipped && handleSelectTitle(title.name)}
              >
                <div className="text-2xl mb-2">{title.icon}</div>
                <div className={`font-bold ${isUnlocked ? 'text-white' : 'text-gray-600'}`}>
                  {isUnlocked ? title.name : '???'}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {isUnlocked ? title.description : 'Locked'}
                </div>
                {isEquipped && (
                  <div className="mt-2 text-xs text-neon-purple font-semibold">
                    ✓ Equipped
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
      
      {/* Title selector modal */}
      <AnimatePresence>
        {showTitleSelector && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowTitleSelector(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="hunter-card p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-white mb-4">Select Title</h3>
              
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {unlockedTitles.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-3">🏆</div>
                    <p className="text-gray-400">No titles unlocked yet</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Complete achievements to earn titles!
                    </p>
                  </div>
                ) : (
                  unlockedTitles.map((titleName) => {
                    const titleData = Object.values(TITLES).find(t => t.name === titleName) || {};
                    const isEquipped = user.title === titleName;
                    
                    return (
                      <motion.button
                        key={titleName}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleSelectTitle(titleName)}
                        className={`w-full p-4 rounded-xl text-left transition-all flex items-center gap-3 ${
                          isEquipped
                            ? 'bg-neon-purple/20 border border-neon-purple'
                            : 'bg-hunter-border hover:bg-hunter-border/80'
                        }`}
                      >
                        <span className="text-2xl">{titleData.icon || '🏆'}</span>
                        <div>
                          <div className="font-bold text-white">{titleName}</div>
                          <div className="text-xs text-gray-400">{titleData.description}</div>
                        </div>
                        {isEquipped && (
                          <HiCheck className="w-5 h-5 text-neon-purple ml-auto" />
                        )}
                      </motion.button>
                    );
                  })
                )}
              </div>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowTitleSelector(false)}
                className="w-full btn-secondary mt-4"
              >
                Close
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Profile;
