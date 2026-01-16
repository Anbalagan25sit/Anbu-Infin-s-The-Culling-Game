const mongoose = require('mongoose');

const questSchema = new mongoose.Schema({
  // Owner
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  
  // Source habit
  habit: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Habit',
    required: true,
  },
  
  // Quest date (the day this quest is for)
  questDate: {
    type: Date,
    required: true,
    index: true,
  },
  
  // Quest details (snapshot from habit at time of generation)
  name: {
    type: String,
    required: true,
  },
  description: String,
  icon: {
    type: String,
    default: '⚔️',
  },
  difficulty: {
    type: String,
    enum: ['E', 'D', 'C', 'B', 'A', 'S'],
    required: true,
  },
  baseXP: {
    type: Number,
    required: true,
  },
  
  // Status
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'skipped'],
    default: 'pending',
  },
  
  // Completion details
  completedAt: {
    type: Date,
    default: null,
  },
  xpEarned: {
    type: Number,
    default: 0,
  },
  streakMultiplier: {
    type: Number,
    default: 1,
  },
  bonusXP: {
    type: Number,
    default: 0,
  },
  
  // For tracking
  habitStreak: {
    type: Number,
    default: 0,
  },
  
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Compound index for efficient daily quest lookup
questSchema.index({ user: 1, questDate: 1 });
questSchema.index({ user: 1, status: 1, questDate: 1 });
questSchema.index({ habit: 1, questDate: 1 }, { unique: true });

// Static method to generate quests for a user for a given date
questSchema.statics.generateDailyQuests = async function(userId, date = new Date()) {
  const Habit = mongoose.model('Habit');
  
  // Normalize date to start of day
  const questDate = new Date(date);
  questDate.setHours(0, 0, 0, 0);
  
  // Get all active habits for user
  const habits = await Habit.find({
    user: userId,
    isActive: true,
    isArchived: false,
    isPaused: false,
  });
  
  const quests = [];
  
  for (const habit of habits) {
    // Check if habit is due today
    if (!habit.isDueToday(questDate)) continue;
    
    // Check if quest already exists for this habit and date
    const existingQuest = await this.findOne({
      habit: habit._id,
      questDate: questDate,
    });
    
    if (existingQuest) continue;
    
    // Create new quest
    const quest = await this.create({
      user: userId,
      habit: habit._id,
      questDate: questDate,
      name: habit.name,
      description: habit.description,
      icon: habit.icon,
      difficulty: habit.difficulty,
      baseXP: habit.getEffectiveXP(),
      habitStreak: habit.currentStreak,
    });
    
    quests.push(quest);
  }
  
  return quests;
};

// Get today's quests for a user
questSchema.statics.getTodayQuests = async function(userId, date = new Date()) {
  const questDate = new Date(date);
  questDate.setHours(0, 0, 0, 0);
  
  const nextDay = new Date(questDate);
  nextDay.setDate(nextDay.getDate() + 1);
  
  return await this.find({
    user: userId,
    questDate: {
      $gte: questDate,
      $lt: nextDay,
    },
  }).populate('habit', 'name icon difficulty category').sort({ difficulty: -1 });
};

module.exports = mongoose.model('Quest', questSchema);
