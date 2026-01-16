const mongoose = require('mongoose');

// Activity feed for social features
const activitySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  
  type: {
    type: String,
    enum: [
      'quest_complete',
      'rank_up',
      'level_up',
      'streak_milestone',
      'title_unlocked',
      'buff_activated',
      'friend_added',
      'leaderboard_promotion',
    ],
    required: true,
  },
  
  // Activity details
  data: {
    // For quest_complete
    questName: String,
    xpEarned: Number,
    difficulty: String,
    
    // For rank_up
    oldRank: String,
    newRank: String,
    
    // For level_up
    oldLevel: Number,
    newLevel: Number,
    
    // For streak_milestone
    streakDays: Number,
    habitName: String,
    
    // For title_unlocked
    titleId: String,
    titleName: String,
    
    // For buff_activated
    buffId: String,
    buffName: String,
    
    // For friend_added
    friendId: String,
    friendName: String,
    
    // For leaderboard_promotion
    oldLeague: String,
    newLeague: String,
  },
  
  // Visibility
  isPublic: {
    type: Boolean,
    default: true,
  },
  
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

// Auto-expire old activities after 30 days
activitySchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

// Get friend feed
activitySchema.statics.getFriendFeed = async function(userId, friendIds, limit = 50) {
  return await this.find({
    user: { $in: [userId, ...friendIds] },
    isPublic: true,
  })
    .populate('user', 'username hunterName avatar rank')
    .sort({ createdAt: -1 })
    .limit(limit);
};

module.exports = mongoose.model('Activity', activitySchema);
