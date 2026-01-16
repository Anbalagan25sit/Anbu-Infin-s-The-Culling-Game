import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiPlus, HiPencil, HiTrash, HiPause, HiPlay, HiFire, HiLightningBolt } from 'react-icons/hi';
import useHabitStore from '../store/habitStore';
import useAuthStore from '../store/authStore';
import HabitForm from '../components/habits/HabitForm';
import { RANKS, DIFFICULTY_XP, CATEGORIES, formatNumber } from '../utils/constants';
import toast from 'react-hot-toast';

const Habits = () => {
  const { habits, isLoading, fetchHabits, createHabit, updateHabit, deleteHabit, togglePause } = useHabitStore();
  const { user } = useAuthStore();
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [filter, setFilter] = useState('active');
  
  useEffect(() => {
    fetchHabits({ includeArchived: filter === 'archived' });
  }, [fetchHabits, filter]);
  
  const handleCreateHabit = async (data) => {
    const result = await createHabit(data);
    if (result.success) {
      toast.success('Quest created!');
      setShowForm(false);
    } else {
      toast.error(result.error || 'Failed to create quest');
    }
  };
  
  const handleUpdateHabit = async (data) => {
    const result = await updateHabit(editingHabit._id, data);
    if (result.success) {
      toast.success('Quest updated!');
      setEditingHabit(null);
    } else {
      toast.error(result.error || 'Failed to update quest');
    }
  };
  
  const handleDeleteHabit = async (habitId) => {
    if (!window.confirm('Archive this quest? You can restore it later.')) return;
    
    const result = await deleteHabit(habitId);
    if (result.success) {
      toast.success('Quest archived');
    } else {
      toast.error(result.error || 'Failed to archive quest');
    }
  };
  
  const handleTogglePause = async (habitId) => {
    const result = await togglePause(habitId);
    if (result.success) {
      toast.success(result.habit.isPaused ? 'Quest paused' : 'Quest resumed');
    } else {
      toast.error(result.error || 'Failed to toggle pause');
    }
  };
  
  const rankData = user?.rank ? RANKS[user.rank] : RANKS.E;
  const activeHabits = habits.filter(h => !h.isArchived && !h.isPaused);
  const pausedHabits = habits.filter(h => !h.isArchived && h.isPaused);
  const archivedHabits = habits.filter(h => h.isArchived);
  
  const displayHabits = filter === 'active' 
    ? activeHabits 
    : filter === 'paused' 
    ? pausedHabits 
    : archivedHabits;
  
  const maxHabits = rankData.maxHabits;
  const canCreateMore = activeHabits.length < maxHabits;
  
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
          <h1 className="text-3xl font-display font-bold text-white">My Quests</h1>
          <p className="text-gray-500 mt-1">
            Manage your recurring quests ({activeHabits.length}/{maxHabits} slots used)
          </p>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowForm(true)}
          disabled={!canCreateMore}
          className={`btn-primary flex items-center gap-2 ${!canCreateMore ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <HiPlus className="w-5 h-5" />
          New Quest
        </motion.button>
      </div>
      
      {/* Slot indicator */}
      <div className="hunter-card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-400">Quest Slots</span>
          <span className={`font-bold ${canCreateMore ? 'text-neon-blue' : 'text-red-500'}`}>
            {activeHabits.length} / {maxHabits}
          </span>
        </div>
        <div className="w-full h-2 bg-hunter-border rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(activeHabits.length / maxHabits) * 100}%` }}
            className={`h-full rounded-full ${
              canCreateMore ? 'bg-neon-blue' : 'bg-red-500'
            }`}
          />
        </div>
        {!canCreateMore && (
          <p className="text-xs text-red-400 mt-2">
            Rank up to unlock more quest slots!
          </p>
        )}
      </div>
      
      {/* Filter tabs */}
      <div className="flex gap-2">
        {[
          { key: 'active', label: 'Active', count: activeHabits.length },
          { key: 'paused', label: 'Paused', count: pausedHabits.length },
          { key: 'archived', label: 'Archived', count: archivedHabits.length },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filter === tab.key
                ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue'
                : 'bg-hunter-card text-gray-400 hover:text-white border border-transparent'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>
      
      {/* Habits grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {displayHabits.map((habit, index) => {
            const difficultyData = RANKS[habit.difficulty];
            const category = CATEGORIES[habit.category] || CATEGORIES.other;
            
            return (
              <motion.div
                key={habit._id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.05 }}
                className={`hunter-card p-5 ${habit.isPaused ? 'opacity-60' : ''}`}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-hunter-border flex items-center justify-center text-2xl">
                      {habit.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-white">{habit.name}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span 
                          className="text-xs px-2 py-0.5 rounded font-bold"
                          style={{ 
                            backgroundColor: `${difficultyData?.color || '#6b7280'}20`,
                            color: difficultyData?.color || '#6b7280',
                          }}
                        >
                          {habit.difficulty}-Rank
                        </span>
                        <span className="text-xs text-gray-500">
                          {category.icon} {category.label}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Actions menu */}
                  <div className="flex gap-1">
                    <button
                      onClick={() => setEditingHabit(habit)}
                      className="p-2 rounded-lg hover:bg-hunter-border text-gray-500 hover:text-white transition-colors"
                    >
                      <HiPencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleTogglePause(habit._id)}
                      className="p-2 rounded-lg hover:bg-hunter-border text-gray-500 hover:text-amber-500 transition-colors"
                    >
                      {habit.isPaused ? <HiPlay className="w-4 h-4" /> : <HiPause className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => handleDeleteHabit(habit._id)}
                      className="p-2 rounded-lg hover:bg-hunter-border text-gray-500 hover:text-red-500 transition-colors"
                    >
                      <HiTrash className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                {/* Description */}
                {habit.description && (
                  <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                    {habit.description}
                  </p>
                )}
                
                {/* Stats */}
                <div className="flex items-center gap-4 pt-3 border-t border-hunter-border">
                  <div className="flex items-center gap-1.5">
                    <HiLightningBolt className="w-4 h-4 text-neon-blue" />
                    <span className="text-sm text-neon-blue font-semibold">
                      {habit.customXP || DIFFICULTY_XP[habit.difficulty]} XP
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1.5">
                    <HiFire className="w-4 h-4 text-orange-500" />
                    <span className="text-sm text-orange-500">
                      {habit.currentStreak || 0} streak
                    </span>
                  </div>
                  
                  <span className="text-xs text-gray-600 ml-auto capitalize">
                    {habit.frequency}
                  </span>
                </div>
                
                {/* Total XP earned */}
                <div className="mt-3 text-xs text-gray-600">
                  Total: {formatNumber(habit.totalXPEarned || 0)} XP • {habit.totalCompletions || 0} completions
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        
        {/* Empty state */}
        {displayHabits.length === 0 && (
          <div className="col-span-full hunter-card p-12 text-center">
            <div className="text-6xl mb-4">
              {filter === 'active' ? '⚔️' : filter === 'paused' ? '⏸️' : '📦'}
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
              No {filter} quests
            </h3>
            <p className="text-gray-400">
              {filter === 'active' 
                ? 'Create your first quest to start your journey!'
                : filter === 'paused'
                ? 'Paused quests will appear here'
                : 'Archived quests will appear here'}
            </p>
          </div>
        )}
      </div>
      
      {/* Create/Edit Form Modal */}
      <AnimatePresence>
        {(showForm || editingHabit) && (
          <HabitForm
            habit={editingHabit}
            onSubmit={editingHabit ? handleUpdateHabit : handleCreateHabit}
            onCancel={() => {
              setShowForm(false);
              setEditingHabit(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Habits;
