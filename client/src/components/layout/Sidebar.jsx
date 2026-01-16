import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HiHome,
  HiLightningBolt,
  HiCollection,
  HiChartBar,
  HiUserGroup,
  HiUser,
  HiLogout,
  HiChevronLeft,
  HiChevronRight,
} from 'react-icons/hi';
import useAuthStore from '../../store/authStore';
import useUIStore from '../../store/uiStore';
import { RANKS } from '../../utils/constants';

const navItems = [
  { path: '/dashboard', icon: HiHome, label: 'Dashboard' },
  { path: '/quests', icon: HiLightningBolt, label: 'Daily Quests' },
  { path: '/habits', icon: HiCollection, label: 'Habits' },
  { path: '/leaderboard', icon: HiChartBar, label: 'Leaderboard' },
  { path: '/friends', icon: HiUserGroup, label: 'Friends' },
  { path: '/profile', icon: HiUser, label: 'Profile' },
];

const Sidebar = () => {
  const { user, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const navigate = useNavigate();
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  const rankData = user?.rank ? RANKS[user.rank] : RANKS.E;
  
  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarOpen ? 256 : 80 }}
      className="fixed left-0 top-0 h-screen bg-hunter-card border-r border-hunter-border flex flex-col z-50"
    >
      {/* Logo */}
      <div className="p-4 border-b border-hunter-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-black flex items-center justify-center flex-shrink-0 overflow-hidden shadow-[0_0_15px_rgba(59,130,246,0.5)]">
            <img src="/app-icon.png" alt="The Culling Game" className="w-10 h-10 object-cover" />
          </div>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <h1 className="font-display font-bold text-white text-sm">THE CULLING</h1>
              <p className="text-xs text-neon-blue">GAME</p>
            </motion.div>
          )}
        </div>
      </div>
      
      {/* User info */}
      {user && (
        <div className="p-4 border-b border-hunter-border">
          <div className="flex items-center gap-3">
            <div className={`relative w-10 h-10 rounded-full flex-shrink-0 border-2 ${rankData.borderClass || 'border-gray-500'} ${rankData.glowClass ? 'shadow-lg ' + rankData.glowClass : ''}`}>
              <img 
                src={user?.avatarUrl || localStorage.getItem(`avatar_${user?._id}`) || '/default-avatar.png'} 
                alt="Avatar"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="overflow-hidden"
              >
                <p className="font-semibold text-white truncate">{user.hunterName}</p>
                <p className={`text-xs ${rankData.textClass}`}>
                  Lv.{user.level} • {rankData.name}
                </p>
              </motion.div>
            )}
          </div>
        </div>
      )}
      
      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                isActive
                  ? 'bg-neon-blue/20 text-neon-blue'
                  : 'text-gray-400 hover:bg-hunter-border hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-medium"
              >
                {item.label}
              </motion.span>
            )}
          </NavLink>
        ))}
      </nav>
      
      {/* Bottom section */}
      <div className="p-4 border-t border-hunter-border space-y-2">
        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-400 hover:bg-red-600/20 hover:text-red-400 transition-all duration-200"
        >
          <HiLogout className="w-5 h-5 flex-shrink-0" />
          {sidebarOpen && <span className="font-medium">Logout</span>}
        </button>
        
        {/* Toggle button */}
        <button
          onClick={toggleSidebar}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-gray-500 hover:bg-hunter-border hover:text-white transition-all duration-200"
        >
          {sidebarOpen ? (
            <>
              <HiChevronLeft className="w-5 h-5" />
              <span className="text-sm">Collapse</span>
            </>
          ) : (
            <HiChevronRight className="w-5 h-5" />
          )}
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
