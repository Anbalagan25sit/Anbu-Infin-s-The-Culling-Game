const mongoose = require('mongoose');

const habitSchema = new mongoose.Schema({
  // Owner
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  
  // Basic Info
  name: {
    type: String,
    required: [true, 'Habit name is required'],
    trim: true,
    maxlength: [100, 'Habit name cannot exceed 100 characters'],
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  icon: {
    type: String,
    default: '⚔️',
  },
  
  // Difficulty & XP
  difficulty: {
    type: String,
    enum: ['E', 'D', 'C', 'B', 'A', 'S'],
    default: 'E',
    required: true,
  },
  baseXP: {
    type: Number,
    default: function() {
      const xpMap = { E: 10, D: 25, C: 50, B: 100, A: 200, S: 500 };
      return xpMap[this.difficulty] || 10;
    },
  },
  customXP: {
    type: Number,
    default: null, // If set, overrides baseXP
  },
  
  // Frequency
  frequency: {
    type: String,
    enum: ['daily', 'weekly', 'custom'],
    default: 'daily',
  },
  // For weekly: which days (0 = Sunday, 6 = Saturday)
  customDays: [{
    type: Number,
    min: 0,
    max: 6,
  }],
  // For weekly habits
  timesPerWeek: {
    type: Number,
    default: 1,
    min: 1,
    max: 7,
  },
  
  // Streak tracking
  currentStreak: {
    type: Number,
    default: 0,
  },
  longestStreak: {
    type: Number,
    default: 0,
  },
  lastCompletedDate: {
    type: Date,
    default: null,
  },
  
  // Stats
  totalCompletions: {
    type: Number,
    default: 0,
  },
  totalXPEarned: {
    type: Number,
    default: 0,
  },
  
  // Status
  isActive: {
    type: Boolean,
    default: true,
  },
  isPaused: {
    type: Boolean,
    default: false,
  },
  isArchived: {
    type: Boolean,
    default: false,
  },
  
  // Category/Tags
  category: {
    type: String,
    enum: ['fitness', 'learning', 'health', 'productivity', 'mindfulness', 'social', 'creative', 'other'],
    default: 'other',
  },
  tags: [{
    type: String,
    trim: true,
  }],
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  pausedAt: {
    type: Date,
    default: null,
  },
  archivedAt: {
    type: Date,
    default: null,
  },
});

// Calculate effective XP (with difficulty)
habitSchema.methods.getEffectiveXP = function() {
  return this.customXP || this.baseXP;
};

// Check if habit is due today
habitSchema.methods.isDueToday = function(today = new Date()) {
  if (this.isPaused || this.isArchived) return false;
  
  const dayOfWeek = today.getDay();
  
  switch (this.frequency) {
    case 'daily':
      return true;
    case 'weekly':
      return this.customDays.includes(dayOfWeek);
    case 'custom':
      return this.customDays.includes(dayOfWeek);
    default:
      return true;
  }
};

// Update streak on completion
habitSchema.methods.updateStreak = function(completionDate = new Date()) {
  const today = new Date(completionDate);
  today.setHours(0, 0, 0, 0);
  
  if (this.lastCompletedDate) {
    const lastDate = new Date(this.lastCompletedDate);
    lastDate.setHours(0, 0, 0, 0);
    
    const diffDays = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      // Consecutive day
      this.currentStreak += 1;
    } else if (diffDays > 1) {
      // Streak broken
      this.currentStreak = 1;
    }
    // diffDays === 0: Same day, no change
  } else {
    // First completion
    this.currentStreak = 1;
  }
  
  // Update longest streak
  if (this.currentStreak > this.longestStreak) {
    this.longestStreak = this.currentStreak;
  }
  
  this.lastCompletedDate = completionDate;
  this.totalCompletions += 1;
};

// Pre-save middleware
habitSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Auto-set baseXP based on difficulty
  const xpMap = { E: 10, D: 25, C: 50, B: 100, A: 200, S: 500 };
  this.baseXP = xpMap[this.difficulty] || 10;
  
  next();
});

// Index for efficient queries
habitSchema.index({ user: 1, isActive: 1, isArchived: 1 });
habitSchema.index({ user: 1, frequency: 1, customDays: 1 });

module.exports = mongoose.model('Habit', habitSchema);
