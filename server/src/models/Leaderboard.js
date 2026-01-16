const mongoose = require('mongoose');

const leaderboardSchema = new mongoose.Schema({
  // Week identifier (ISO week string, e.g., "2026-W03")
  weekId: {
    type: String,
    required: true,
    index: true,
  },
  
  // League tier
  league: {
    type: String,
    enum: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master', 'Grandmaster'],
    required: true,
    index: true,
  },
  
  // Participants
  participants: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    weeklyXP: {
      type: Number,
      default: 0,
    },
    rank: {
      type: Number,
      default: 0,
    },
    previousRank: {
      type: Number,
      default: 0,
    },
    questsCompleted: {
      type: Number,
      default: 0,
    },
    perfectDays: {
      type: Number,
      default: 0,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  
  // Status
  status: {
    type: String,
    enum: ['active', 'completed'],
    default: 'active',
  },
  
  // Timestamps
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  
  // Results (populated when week ends)
  results: {
    promoted: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    demoted: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    maintained: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
  },
  
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Get current week ID
leaderboardSchema.statics.getCurrentWeekId = function() {
  const now = new Date();
  const year = now.getFullYear();
  const oneJan = new Date(year, 0, 1);
  const weekNum = Math.ceil(((now - oneJan) / 86400000 + oneJan.getDay() + 1) / 7);
  return `${year}-W${weekNum.toString().padStart(2, '0')}`;
};

// Get week dates
leaderboardSchema.statics.getWeekDates = function(weekId = null) {
  if (!weekId) weekId = this.getCurrentWeekId();
  
  const [year, week] = weekId.split('-W');
  const jan1 = new Date(parseInt(year), 0, 1);
  const daysToAdd = (parseInt(week) - 1) * 7 - jan1.getDay() + 1;
  
  const startDate = new Date(jan1);
  startDate.setDate(jan1.getDate() + daysToAdd);
  startDate.setHours(0, 0, 0, 0);
  
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 6);
  endDate.setHours(23, 59, 59, 999);
  
  return { startDate, endDate };
};

// Get or create leaderboard for a league and week
leaderboardSchema.statics.getOrCreateLeaderboard = async function(league, weekId = null) {
  if (!weekId) weekId = this.getCurrentWeekId();
  
  let leaderboard = await this.findOne({ weekId, league });
  
  if (!leaderboard) {
    const { startDate, endDate } = this.getWeekDates(weekId);
    leaderboard = await this.create({
      weekId,
      league,
      startDate,
      endDate,
      participants: [],
    });
  }
  
  return leaderboard;
};

// Add or update participant
leaderboardSchema.methods.updateParticipant = async function(userId, xpGained, questCompleted = false) {
  const participantIndex = this.participants.findIndex(
    p => p.user.toString() === userId.toString()
  );
  
  if (participantIndex === -1) {
    // Add new participant
    this.participants.push({
      user: userId,
      weeklyXP: xpGained,
      questsCompleted: questCompleted ? 1 : 0,
    });
  } else {
    // Update existing
    this.participants[participantIndex].weeklyXP += xpGained;
    if (questCompleted) {
      this.participants[participantIndex].questsCompleted += 1;
    }
  }
  
  // Re-rank participants
  this.participants.sort((a, b) => b.weeklyXP - a.weeklyXP);
  this.participants.forEach((p, index) => {
    p.previousRank = p.rank;
    p.rank = index + 1;
  });
  
  await this.save();
  return this;
};

// Get top N participants
leaderboardSchema.methods.getTopParticipants = async function(limit = 50) {
  await this.populate('participants.user', 'username hunterName avatar rank level');
  return this.participants.slice(0, limit);
};

// Compound index
leaderboardSchema.index({ weekId: 1, league: 1 }, { unique: true });

module.exports = mongoose.model('Leaderboard', leaderboardSchema);
