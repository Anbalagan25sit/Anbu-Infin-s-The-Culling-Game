const express = require('express');
const { User, Quest } = require('../models');
const { protect } = require('../middleware/auth');
const {
  calculateXPProgress,
  getRankFromLevel,
  calculateStreakMultiplier,
  RANKS,
  TITLES,
  SHADOW_BUFFS,
} = require('../utils/gameSystem');

const router = express.Router();

// @route   GET /api/stats/dashboard
// @desc    Get user dashboard stats
// @access  Private
router.get('/dashboard', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const xpProgress = calculateXPProgress(user.totalXP);
    const rank = getRankFromLevel(user.level);
    const streakMultiplier = calculateStreakMultiplier(user.currentStreak);

    // Get today's quest progress
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayQuests = await Quest.find({
      user: req.user._id,
      questDate: { $gte: today, $lt: tomorrow },
    });

    const questStats = {
      total: todayQuests.length,
      completed: todayQuests.filter(q => q.status === 'completed').length,
      pending: todayQuests.filter(q => q.status === 'pending').length,
      xpEarned: todayQuests.reduce((sum, q) => sum + q.xpEarned, 0),
    };

    // Get weekly stats
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());

    const weekQuests = await Quest.find({
      user: req.user._id,
      status: 'completed',
      questDate: { $gte: weekStart },
    });

    const weeklyStats = {
      questsCompleted: weekQuests.length,
      xpEarned: weekQuests.reduce((sum, q) => sum + q.xpEarned, 0),
    };

    // Check active buffs
    const now = new Date();
    const activeBuffs = user.activeBuffs
      .filter(b => b.expiresAt > now)
      .map(b => ({
        ...SHADOW_BUFFS[b.buffId],
        buffId: b.buffId,
        activatedAt: b.activatedAt,
        expiresAt: b.expiresAt,
        timeRemaining: b.expiresAt - now,
      }));

    res.json({
      success: true,
      dashboard: {
        user: {
          id: user._id,
          username: user.username,
          hunterName: user.hunterName,
          avatar: user.avatar,
          totalXP: user.totalXP,
          level: user.level,
          rank: user.rank,
          rankData: rank,
          xpProgress,
          currentStreak: user.currentStreak,
          longestStreak: user.longestStreak,
          streakMultiplier,
          graceTokens: user.graceTokens,
          activeTitle: user.activeTitle,
          currentLeague: user.currentLeague,
          weeklyXP: user.weeklyXP,
        },
        today: questStats,
        weekly: weeklyStats,
        activeBuffs,
        titles: user.titles.map(t => ({
          ...TITLES[t.titleId],
          titleId: t.titleId,
          unlockedAt: t.unlockedAt,
        })),
      },
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   GET /api/stats/history
// @desc    Get historical XP data
// @access  Private
router.get('/history', protect, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    startDate.setHours(0, 0, 0, 0);

    const quests = await Quest.find({
      user: req.user._id,
      status: 'completed',
      completedAt: { $gte: startDate },
    }).sort({ completedAt: 1 });

    // Aggregate by date
    const dailyData = {};
    let cumulativeXP = 0;

    quests.forEach(q => {
      const date = q.completedAt.toISOString().split('T')[0];
      if (!dailyData[date]) {
        dailyData[date] = {
          date,
          xp: 0,
          questsCompleted: 0,
          cumulativeXP: 0,
        };
      }
      dailyData[date].xp += q.xpEarned;
      dailyData[date].questsCompleted += 1;
    });

    // Add cumulative XP
    const sortedDates = Object.keys(dailyData).sort();
    sortedDates.forEach(date => {
      cumulativeXP += dailyData[date].xp;
      dailyData[date].cumulativeXP = cumulativeXP;
    });

    res.json({
      success: true,
      history: sortedDates.map(date => dailyData[date]),
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   GET /api/stats/ranks
// @desc    Get all rank information
// @access  Public
router.get('/ranks', (req, res) => {
  res.json({
    success: true,
    ranks: RANKS,
  });
});

// @route   GET /api/stats/titles
// @desc    Get all titles
// @access  Public
router.get('/titles', (req, res) => {
  res.json({
    success: true,
    titles: TITLES,
  });
});

// @route   GET /api/stats/buffs
// @desc    Get all shadow buffs
// @access  Public
router.get('/buffs', (req, res) => {
  res.json({
    success: true,
    buffs: SHADOW_BUFFS,
  });
});

module.exports = router;
