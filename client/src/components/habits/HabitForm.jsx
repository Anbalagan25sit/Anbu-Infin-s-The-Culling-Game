import { useState } from 'react';
import { motion } from 'framer-motion';
import { HiX, HiPlus } from 'react-icons/hi';
import { RANKS, DIFFICULTY_XP, CATEGORIES, DAYS, HABIT_ICONS } from '../../utils/constants';

const HabitForm = ({ habit = null, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: habit?.name || '',
    description: habit?.description || '',
    icon: habit?.icon || '⚔️',
    difficulty: habit?.difficulty || 'E',
    frequency: habit?.frequency || 'daily',
    customDays: habit?.customDays || [],
    category: habit?.category || 'other',
  });
  
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    
    setIsSubmitting(true);
    await onSubmit(formData);
    setIsSubmitting(false);
  };
  
  const toggleDay = (day) => {
    setFormData(prev => ({
      ...prev,
      customDays: prev.customDays.includes(day)
        ? prev.customDays.filter(d => d !== day)
        : [...prev.customDays, day],
    }));
  };
  
  const selectedXP = DIFFICULTY_XP[formData.difficulty];
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg hunter-card p-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-display font-bold text-white">
            {habit ? 'Edit Quest' : 'Create New Quest'}
          </h2>
          <button
            onClick={onCancel}
            className="p-2 rounded-lg hover:bg-hunter-border transition-colors"
          >
            <HiX className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Icon & Name row */}
          <div className="flex gap-3">
            {/* Icon picker */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowIconPicker(!showIconPicker)}
                className="w-14 h-14 rounded-xl bg-hunter-border hover:bg-hunter-card border border-hunter-border hover:border-neon-blue/50 flex items-center justify-center text-2xl transition-all"
              >
                {formData.icon}
              </button>
              
              {showIconPicker && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute top-full left-0 mt-2 p-3 bg-hunter-card border border-hunter-border rounded-xl shadow-xl z-10 grid grid-cols-6 gap-2"
                >
                  {HABIT_ICONS.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => {
                        setFormData(prev => ({ ...prev, icon }));
                        setShowIconPicker(false);
                      }}
                      className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl hover:bg-hunter-border transition-colors ${
                        formData.icon === icon ? 'bg-neon-blue/20 border border-neon-blue' : ''
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>
            
            {/* Name input */}
            <div className="flex-1">
              <label className="block text-sm text-gray-400 mb-1">Quest Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Morning Workout"
                className="w-full px-4 py-2.5 bg-hunter-border border border-hunter-border rounded-lg text-white placeholder-gray-500 focus:border-neon-blue focus:outline-none transition-colors"
                maxLength={100}
                required
              />
            </div>
          </div>
          
          {/* Description */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Description (optional)</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe your quest..."
              rows={2}
              className="w-full px-4 py-2.5 bg-hunter-border border border-hunter-border rounded-lg text-white placeholder-gray-500 focus:border-neon-blue focus:outline-none transition-colors resize-none"
              maxLength={500}
            />
          </div>
          
          {/* Difficulty selector */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">
              Difficulty Rank
              <span className="ml-2 text-neon-blue">+{selectedXP} XP</span>
            </label>
            <div className="grid grid-cols-6 gap-2">
              {Object.entries(RANKS).filter(([key]) => key !== 'NATIONAL').map(([key, rank]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, difficulty: key }))}
                  className={`py-2.5 rounded-lg font-bold text-sm transition-all ${
                    formData.difficulty === key
                      ? `${rank.bgClass} text-white shadow-lg`
                      : 'bg-hunter-border text-gray-400 hover:text-white'
                  }`}
                  style={formData.difficulty === key ? { boxShadow: `0 0 20px ${rank.color}40` } : {}}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>
          
          {/* Frequency */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Frequency</label>
            <div className="flex gap-2">
              {['daily', 'weekly', 'custom'].map((freq) => (
                <button
                  key={freq}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, frequency: freq }))}
                  className={`flex-1 py-2.5 rounded-lg font-medium capitalize transition-all ${
                    formData.frequency === freq
                      ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue'
                      : 'bg-hunter-border text-gray-400 hover:text-white border border-transparent'
                  }`}
                >
                  {freq}
                </button>
              ))}
            </div>
          </div>
          
          {/* Custom days (shown for weekly/custom) */}
          {(formData.frequency === 'weekly' || formData.frequency === 'custom') && (
            <div>
              <label className="block text-sm text-gray-400 mb-2">Select Days</label>
              <div className="flex gap-2">
                {DAYS.map((day) => (
                  <button
                    key={day.value}
                    type="button"
                    onClick={() => toggleDay(day.value)}
                    className={`flex-1 py-2.5 rounded-lg font-medium text-sm transition-all ${
                      formData.customDays.includes(day.value)
                        ? 'bg-neon-purple/20 text-neon-purple border border-neon-purple'
                        : 'bg-hunter-border text-gray-400 hover:text-white border border-transparent'
                    }`}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {/* Category */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Category</label>
            <div className="grid grid-cols-4 gap-2">
              {Object.entries(CATEGORIES).map(([key, cat]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, category: key }))}
                  className={`py-2 px-3 rounded-lg text-sm transition-all flex items-center justify-center gap-1.5 ${
                    formData.category === key
                      ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue'
                      : 'bg-hunter-border text-gray-400 hover:text-white border border-transparent'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span className="hidden sm:inline">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>
          
          {/* Submit buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!formData.name.trim() || isSubmitting}
              className="flex-1 btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <HiPlus className="w-5 h-5" />
                  {habit ? 'Save Changes' : 'Create Quest'}
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default HabitForm;
