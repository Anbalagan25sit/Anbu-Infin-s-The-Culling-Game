const express = require('express');
const { User, Activity, Leaderboard } = require('../models');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/social/friends
// @desc    Get friends list
// @access  Private
router.get('/friends', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('friends', 'username hunterName avatar totalXP level rank currentStreak weeklyXP currentLeague')
      .populate('friendRequests.received', 'username hunterName avatar level rank')
      .populate('friendRequests.sent', 'username hunterName avatar level rank');

    res.json({
      success: true,
      friends: user.friends,
      pendingRequests: {
        received: user.friendRequests.received,
        sent: user.friendRequests.sent,
      },
    });
  } catch (error) {
    console.error('Get friends error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   GET /api/social/search
// @desc    Search for users
// @access  Private
router.get('/search', protect, async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Search query must be at least 2 characters',
      });
    }

    const users = await User.find({
      _id: { $ne: req.user._id },
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { hunterName: { $regex: q, $options: 'i' } },
      ],
    })
      .select('username hunterName avatar totalXP level rank')
      .limit(20);

    // Add friend status
    const currentUser = await User.findById(req.user._id);
    const usersWithStatus = users.map(u => ({
      ...u.toObject(),
      isFriend: currentUser.friends.includes(u._id),
      requestSent: currentUser.friendRequests.sent.includes(u._id),
      requestReceived: currentUser.friendRequests.received.includes(u._id),
    }));

    res.json({
      success: true,
      users: usersWithStatus,
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   POST /api/social/friend-request/:userId
// @desc    Send friend request
// @access  Private
router.post('/friend-request/:userId', protect, async (req, res) => {
  try {
    const targetUserId = req.params.userId;
    
    if (targetUserId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        error: 'Cannot send friend request to yourself',
      });
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    const currentUser = await User.findById(req.user._id);

    // Check if already friends
    if (currentUser.friends.includes(targetUserId)) {
      return res.status(400).json({
        success: false,
        error: 'Already friends',
      });
    }

    // Check if request already sent
    if (currentUser.friendRequests.sent.includes(targetUserId)) {
      return res.status(400).json({
        success: false,
        error: 'Friend request already sent',
      });
    }

    // Check if there's a pending request from them
    if (currentUser.friendRequests.received.includes(targetUserId)) {
      // Auto-accept
      currentUser.friends.push(targetUserId);
      targetUser.friends.push(req.user._id);
      
      currentUser.friendRequests.received = currentUser.friendRequests.received.filter(
        id => id.toString() !== targetUserId
      );
      targetUser.friendRequests.sent = targetUser.friendRequests.sent.filter(
        id => id.toString() !== req.user._id.toString()
      );

      await currentUser.save();
      await targetUser.save();

      // Create activity
      await Activity.create({
        user: req.user._id,
        type: 'friend_added',
        data: {
          friendId: targetUserId,
          friendName: targetUser.hunterName,
        },
      });

      // Emit socket events
      if (req.io) {
        req.io.to(req.user._id.toString()).emit('friend:added', targetUser.getPublicProfile());
        req.io.to(targetUserId).emit('friend:added', currentUser.getPublicProfile());
      }

      return res.json({
        success: true,
        message: 'Friend added (request accepted)',
        friend: targetUser.getPublicProfile(),
      });
    }

    // Send friend request
    currentUser.friendRequests.sent.push(targetUserId);
    targetUser.friendRequests.received.push(req.user._id);

    await currentUser.save();
    await targetUser.save();

    // Emit socket event
    if (req.io) {
      req.io.to(targetUserId).emit('friend:request', {
        from: currentUser.getPublicProfile(),
      });
    }

    res.json({
      success: true,
      message: 'Friend request sent',
    });
  } catch (error) {
    console.error('Send friend request error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   POST /api/social/accept-request/:userId
// @desc    Accept friend request
// @access  Private
router.post('/accept-request/:userId', protect, async (req, res) => {
  try {
    const targetUserId = req.params.userId;
    const currentUser = await User.findById(req.user._id);
    const targetUser = await User.findById(targetUserId);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    // Check if request exists
    if (!currentUser.friendRequests.received.includes(targetUserId)) {
      return res.status(400).json({
        success: false,
        error: 'No friend request from this user',
      });
    }

    // Add as friends
    currentUser.friends.push(targetUserId);
    targetUser.friends.push(req.user._id);

    // Remove from pending requests
    currentUser.friendRequests.received = currentUser.friendRequests.received.filter(
      id => id.toString() !== targetUserId
    );
    targetUser.friendRequests.sent = targetUser.friendRequests.sent.filter(
      id => id.toString() !== req.user._id.toString()
    );

    await currentUser.save();
    await targetUser.save();

    // Create activities
    await Activity.create({
      user: req.user._id,
      type: 'friend_added',
      data: {
        friendId: targetUserId,
        friendName: targetUser.hunterName,
      },
    });

    // Emit socket events
    if (req.io) {
      req.io.to(req.user._id.toString()).emit('friend:added', targetUser.getPublicProfile());
      req.io.to(targetUserId).emit('friend:added', currentUser.getPublicProfile());
      req.io.to(targetUserId).emit('friend:requestAccepted', currentUser.getPublicProfile());
    }

    res.json({
      success: true,
      message: 'Friend request accepted',
      friend: targetUser.getPublicProfile(),
    });
  } catch (error) {
    console.error('Accept friend request error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   DELETE /api/social/friend/:userId
// @desc    Remove friend
// @access  Private
router.delete('/friend/:userId', protect, async (req, res) => {
  try {
    const targetUserId = req.params.userId;
    const currentUser = await User.findById(req.user._id);
    const targetUser = await User.findById(targetUserId);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    // Remove from friends
    currentUser.friends = currentUser.friends.filter(
      id => id.toString() !== targetUserId
    );
    targetUser.friends = targetUser.friends.filter(
      id => id.toString() !== req.user._id.toString()
    );

    await currentUser.save();
    await targetUser.save();

    // Emit socket events
    if (req.io) {
      req.io.to(req.user._id.toString()).emit('friend:removed', { friendId: targetUserId });
      req.io.to(targetUserId).emit('friend:removed', { friendId: req.user._id.toString() });
    }

    res.json({
      success: true,
      message: 'Friend removed',
    });
  } catch (error) {
    console.error('Remove friend error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   GET /api/social/activity
// @desc    Get friend activity feed
// @access  Private
router.get('/activity', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const activities = await Activity.getFriendFeed(
      req.user._id,
      user.friends,
      50
    );

    res.json({
      success: true,
      activities,
    });
  } catch (error) {
    console.error('Get activity feed error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   GET /api/social/leaderboard
// @desc    Get weekly leaderboard
// @access  Private
router.get('/leaderboard', protect, async (req, res) => {
  try {
    const { league } = req.query;
    const user = await User.findById(req.user._id);
    const targetLeague = league || user.currentLeague;

    const leaderboard = await Leaderboard.getOrCreateLeaderboard(targetLeague);
    const participants = await leaderboard.getTopParticipants(50);

    // Find current user's position
    const userPosition = leaderboard.participants.findIndex(
      p => p.user.toString() === req.user._id.toString()
    );

    res.json({
      success: true,
      leaderboard: {
        weekId: leaderboard.weekId,
        league: leaderboard.league,
        startDate: leaderboard.startDate,
        endDate: leaderboard.endDate,
        participants,
        userRank: userPosition !== -1 ? userPosition + 1 : null,
      },
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   GET /api/social/compare/:userId
// @desc    Get XP comparison data with a friend
// @access  Private
router.get('/compare/:userId', protect, async (req, res) => {
  try {
    const { period = 'weekly' } = req.query;
    const targetUserId = req.params.userId;
    
    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    // Get historical XP data
    const Quest = require('../models/Quest');
    const now = new Date();
    let startDate;

    switch (period) {
      case 'daily':
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'weekly':
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 28);
        break;
      case 'monthly':
        startDate = new Date(now);
        startDate.setMonth(startDate.getMonth() - 6);
        break;
      default:
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 7);
    }

    // Get quest data for both users
    const [currentUserQuests, targetUserQuests] = await Promise.all([
      Quest.find({
        user: req.user._id,
        status: 'completed',
        completedAt: { $gte: startDate },
      }).sort({ completedAt: 1 }),
      Quest.find({
        user: targetUserId,
        status: 'completed',
        completedAt: { $gte: startDate },
      }).sort({ completedAt: 1 }),
    ]);

    // Aggregate by date
    const aggregateByDate = (quests) => {
      const data = {};
      quests.forEach(q => {
        const date = q.completedAt.toISOString().split('T')[0];
        data[date] = (data[date] || 0) + q.xpEarned;
      });
      return data;
    };

    const currentUserData = aggregateByDate(currentUserQuests);
    const targetUserData = aggregateByDate(targetUserQuests);

    // Build comparison data
    const allDates = [...new Set([
      ...Object.keys(currentUserData),
      ...Object.keys(targetUserData),
    ])].sort();

    let currentUserCumulative = 0;
    let targetUserCumulative = 0;

    const comparisonData = allDates.map(date => {
      currentUserCumulative += currentUserData[date] || 0;
      targetUserCumulative += targetUserData[date] || 0;

      return {
        date,
        currentUser: currentUserCumulative,
        friend: targetUserCumulative,
        currentUserDaily: currentUserData[date] || 0,
        friendDaily: targetUserData[date] || 0,
      };
    });

    const currentUser = await User.findById(req.user._id);

    res.json({
      success: true,
      comparison: {
        currentUser: {
          id: currentUser._id,
          name: currentUser.hunterName,
          totalXP: currentUser.totalXP,
          level: currentUser.level,
          rank: currentUser.rank,
        },
        friend: {
          id: targetUser._id,
          name: targetUser.hunterName,
          totalXP: targetUser.totalXP,
          level: targetUser.level,
          rank: targetUser.rank,
        },
        data: comparisonData,
        period,
      },
    });
  } catch (error) {
    console.error('Compare error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

module.exports = router;
