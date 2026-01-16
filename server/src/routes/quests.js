const express = require('express');
const { Quest, Habit, User, Leaderboard, Activity } = require('../models');
const { protect } = require('../middleware/auth');
const {
  calculateLevel,
  calculateXPProgress,
  getRankFromLevel,
  calculateStreakMultiplier,
  DIFFICULTY_XP,
  TITLES,
} = require('../utils/gameSystem');

const router = express.Router();

// @route   GET /api/quests/today
// @desc    Get today's quests (auto-generates if needed)
// @access  Private
router.get('/today', protect, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Generate any missing quests for today
    await Quest.generateDailyQuests(req.user._id, today);

    // Get today's quests
    const quests = await Quest.getTodayQuests(req.user._id, today);

    // Calculate stats
    const totalQuests = quests.length;
    const completedQuests = quests.filter(q => q.status === 'completed').length;
    const totalXPAvailable = quests.reduce((sum, q) => sum + q.baseXP, 0);
    const xpEarnedToday = quests.reduce((sum, q) => sum + q.xpEarned, 0);

    res.json({
      success: true,
      quests,
      stats: {
        total: totalQuests,
        completed: completedQuests,
        pending: totalQuests - completedQuests,
        progress: totalQuests > 0 ? (completedQuests / totalQuests) * 100 : 0,
        totalXPAvailable,
        xpEarnedToday,
      },
    });
  } catch (error) {
    console.error('Get today quests error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   GET /api/quests/history
// @desc    Get quest history
// @access  Private
router.get('/history', protect, async (req, res) => {
  try {
    const { startDate, endDate, limit = 50 } = req.query;
    
    const query = { user: req.user._id };
    
    if (startDate || endDate) {
      query.questDate = {};
      if (startDate) query.questDate.$gte = new Date(startDate);
      if (endDate) query.questDate.$lte = new Date(endDate);
    }

    const quests = await Quest.find(query)
      .sort({ questDate: -1, completedAt: -1 })
      .limit(parseInt(limit))
      .populate('habit', 'name icon category');

    res.json({
      success: true,
      quests,
    });
  } catch (error) {
    console.error('Get quest history error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   POST /api/quests/:id/complete
// @desc    Complete a quest
// @access  Private
router.post('/:id/complete', protect, async (req, res) => {
  try {
    const quest = await Quest.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('habit');

    if (!quest) {
      return res.status(404).json({
        success: false,
        error: 'Quest not found',
      });
    }

    if (quest.status === 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Quest already completed',
      });
    }

    // Calculate XP with multipliers
    const user = await User.findById(req.user._id);
    const rank = getRankFromLevel(user.level);
    const oldLevel = user.level;
    const oldRank = user.rank;
    const oldXP = user.totalXP;

    // Calculate streak multiplier
    const streakMultiplier = calculateStreakMultiplier(user.currentStreak);
    
    // Calculate total XP
    let baseXP = quest.baseXP;
    let bonusXP = 0;
    
    // Apply rank multiplier
    baseXP = Math.floor(baseXP * rank.xpMultiplier);
    
    // Apply streak multiplier
    const xpWithStreak = Math.floor(baseXP * streakMultiplier);
    bonusXP = xpWithStreak - baseXP;
    
    // Check for active buffs
    const now = new Date();
    const activeBuffs = user.activeBuffs.filter(b => b.expiresAt > now);
    let buffBonus = 0;
    
    for (const buff of activeBuffs) {
      if (buff.xpBonus) {
        buffBonus += Math.floor(baseXP * buff.xpBonus);
      }
    }
    bonusXP += buffBonus;
    
    const totalXP = baseXP + bonusXP;

    // Update quest
    quest.status = 'completed';
    quest.completedAt = now;
    quest.xpEarned = totalXP;
    quest.streakMultiplier = streakMultiplier;
    quest.bonusXP = bonusXP;
    quest.habitStreak = quest.habit?.currentStreak || 0;
    await quest.save();

    // Update habit
    if (quest.habit) {
      quest.habit.updateStreak(now);
      quest.habit.totalXPEarned += totalXP;
      await quest.habit.save();
    }

    // Update user
    user.totalXP += totalXP;
    user.weeklyXP += totalXP;
    user.totalQuestsCompleted += 1;
    
    // Update streak
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (user.lastActiveDate) {
      const lastDate = new Date(user.lastActiveDate);
      lastDate.setHours(0, 0, 0, 0);
      
      const diffDays = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        user.currentStreak += 1;
      } else if (diffDays > 1) {
        user.currentStreak = 1;
      }
      // Same day - no streak change
    } else {
      user.currentStreak = 1;
    }
    
    if (user.currentStreak > user.longestStreak) {
      user.longestStreak = user.currentStreak;
    }
    
    user.lastActiveDate = now;

    // Recalculate level and rank
    const newLevel = calculateLevel(user.totalXP);
    user.level = Math.max(newLevel, 1);
    
    const newRankData = getRankFromLevel(user.level);
    user.rank = newRankData.key;

    // Check for title unlocks
    const newTitles = [];
    
    // First quest title
    if (user.totalQuestsCompleted === 1 && !user.titles.find(t => t.titleId === 'first-quest')) {
      user.titles.push({ titleId: 'first-quest' });
      newTitles.push(TITLES['first-quest']);
    }
    
    // Streak titles
    const streakMilestones = { 7: 'streak-7', 30: 'streak-30', 100: 'streak-100' };
    for (const [days, titleId] of Object.entries(streakMilestones)) {
      if (user.currentStreak >= parseInt(days) && !user.titles.find(t => t.titleId === titleId)) {
        user.titles.push({ titleId });
        newTitles.push(TITLES[titleId]);
      }
    }
    
    // XP milestones
    const xpMilestones = { 10000: 'xp-10000', 100000: 'xp-100000' };
    for (const [xp, titleId] of Object.entries(xpMilestones)) {
      if (user.totalXP >= parseInt(xp) && !user.titles.find(t => t.titleId === titleId)) {
        user.titles.push({ titleId });
        newTitles.push(TITLES[titleId]);
      }
    }
    
    // Rank titles
    const rankTitles = { D: 'rank-d', C: 'rank-c', B: 'rank-b', A: 'rank-a', S: 'rank-s', NATIONAL: 'rank-national' };
    if (user.rank !== oldRank && rankTitles[user.rank]) {
      const titleId = rankTitles[user.rank];
      if (!user.titles.find(t => t.titleId === titleId)) {
        user.titles.push({ titleId });
        newTitles.push(TITLES[titleId]);
      }
    }

    await user.save();

    // Update leaderboard
    const leaderboard = await Leaderboard.getOrCreateLeaderboard(user.currentLeague);
    await leaderboard.updateParticipant(user._id, totalXP, true);

    // Create activity
    await Activity.create({
      user: user._id,
      type: 'quest_complete',
      data: {
        questName: quest.name,
        xpEarned: totalXP,
        difficulty: quest.difficulty,
      },
    });

    // Prepare response
    const xpProgress = calculateXPProgress(user.totalXP);
    const leveledUp = newLevel > oldLevel;
    const rankedUp = user.rank !== oldRank;

    const result = {
      success: true,
      quest,
      xpGained: {
        base: baseXP,
        bonus: bonusXP,
        total: totalXP,
        streakMultiplier,
      },
      user: {
        totalXP: user.totalXP,
        level: user.level,
        rank: user.rank,
        currentStreak: user.currentStreak,
        ...xpProgress,
      },
      levelUp: leveledUp ? {
        oldLevel,
        newLevel: user.level,
      } : null,
      rankUp: rankedUp ? {
        oldRank,
        newRank: user.rank,
        newRankData: getRankFromLevel(user.level),
      } : null,
      newTitles: newTitles.length > 0 ? newTitles : null,
    };

    // Emit socket events
    if (req.io) {
      const userId = user._id.toString();
      
      req.io.to(userId).emit('quest:completed', {
        quest,
        xpGained: result.xpGained,
        userStats: result.user,
      });

      if (leveledUp) {
        req.io.to(userId).emit('level:up', result.levelUp);
      }

      if (rankedUp) {
        req.io.to(userId).emit('rank:up', result.rankUp);
        
        // Notify friends
        for (const friendId of user.friends) {
          req.io.to(friendId.toString()).emit('friend:rankUp', {
            friendId: userId,
            friendName: user.hunterName,
            newRank: user.rank,
          });
        }
      }

      if (newTitles.length > 0) {
        req.io.to(userId).emit('title:unlocked', newTitles);
      }

      // Update leaderboard in real-time
      req.io.emit('leaderboard:update', {
        league: user.currentLeague,
        userId,
        weeklyXP: user.weeklyXP,
      });
    }

    res.json(result);
  } catch (error) {
    console.error('Complete quest error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   POST /api/quests/:id/skip
// @desc    Skip a quest (uses grace token)
// @access  Private
router.post('/:id/skip', protect, async (req, res) => {
  try {
    const quest = await Quest.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!quest) {
      return res.status(404).json({
        success: false,
        error: 'Quest not found',
      });
    }

    if (quest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        error: 'Quest cannot be skipped',
      });
    }

    const user = await User.findById(req.user._id);

    if (user.graceTokens < 1) {
      return res.status(400).json({
        success: false,
        error: 'No grace tokens available',
      });
    }

    // Use grace token
    user.graceTokens -= 1;
    await user.save();

    // Mark quest as skipped
    quest.status = 'skipped';
    await quest.save();

    res.json({
      success: true,
      message: 'Quest skipped',
      graceTokensRemaining: user.graceTokens,
    });
  } catch (error) {
    console.error('Skip quest error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

module.exports = router;
