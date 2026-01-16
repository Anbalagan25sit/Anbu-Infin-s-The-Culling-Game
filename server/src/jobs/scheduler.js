const cron = require('node-cron');
const { User, Quest, Leaderboard } = require('../models');
const { calculateXPDecay, calculateGraceTokens, getRankFromLevel } = require('../utils/gameSystem');

/**
 * Daily Tasks (runs at midnight)
 * - Generate daily quests
 * - Process missed quests (XP decay, streak reset)
 * - Award grace tokens for streaks
 */
const setupDailyTasks = () => {
  // Run at midnight every day
  cron.schedule('0 0 * * *', async () => {
    console.log('🌙 Running midnight tasks...');
    
    try {
      const users = await User.find({});
      
      for (const user of users) {
        // Check for missed quests yesterday
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        yesterday.setHours(0, 0, 0, 0);
        
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        
        const missedQuests = await Quest.find({
          user: user._id,
          questDate: {
            $gte: yesterday,
            $lt: todayStart,
          },
          status: 'pending',
        });
        
        if (missedQuests.length > 0) {
          // Mark quests as failed
          await Quest.updateMany(
            {
              _id: { $in: missedQuests.map(q => q._id) },
            },
            {
              $set: { status: 'failed' },
            }
          );
          
          // Apply XP decay
          const newTotalXP = calculateXPDecay(user.totalXP);
          const xpLost = user.totalXP - newTotalXP;
          
          if (xpLost > 0) {
            user.totalXP = newTotalXP;
            console.log(`⚠️ ${user.hunterName} lost ${xpLost} XP due to missed quests`);
          }
          
          // Reset streak if all quests were missed
          const totalYesterdayQuests = await Quest.countDocuments({
            user: user._id,
            questDate: {
              $gte: yesterday,
              $lt: todayStart,
            },
          });
          
          if (missedQuests.length === totalYesterdayQuests && totalYesterdayQuests > 0) {
            user.currentStreak = 0;
            console.log(`💔 ${user.hunterName}'s streak has been reset`);
          }
        }
        
        // Award grace tokens for 7-day streaks
        if (user.currentStreak > 0 && user.currentStreak % 7 === 0) {
          user.graceTokens += 1;
          console.log(`🎁 ${user.hunterName} earned a grace token!`);
        }
        
        // Generate today's quests
        await Quest.generateDailyQuests(user._id, new Date());
        
        await user.save();
      }
      
      console.log('✅ Midnight tasks completed');
    } catch (error) {
      console.error('❌ Midnight task error:', error);
    }
  });
};

/**
 * Weekly Tasks (runs Sunday midnight)
 * - Reset weekly leaderboards
 * - Process promotions/demotions
 * - Reset weekly XP
 */
const setupWeeklyTasks = () => {
  // Run at midnight on Sunday
  cron.schedule('0 0 * * 0', async () => {
    console.log('📊 Running weekly reset...');
    
    try {
      const leagues = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master', 'Grandmaster'];
      const lastWeekId = Leaderboard.getCurrentWeekId();
      
      for (const league of leagues) {
        const leaderboard = await Leaderboard.findOne({
          weekId: lastWeekId,
          league,
        });
        
        if (!leaderboard || leaderboard.participants.length === 0) continue;
        
        // Sort by XP
        leaderboard.participants.sort((a, b) => b.weeklyXP - a.weeklyXP);
        
        // Top 10% get promoted (except Grandmaster)
        // Bottom 10% get demoted (except Bronze)
        const promoteCount = Math.ceil(leaderboard.participants.length * 0.1);
        const demoteCount = Math.ceil(leaderboard.participants.length * 0.1);
        
        const promoted = [];
        const demoted = [];
        
        for (let i = 0; i < leaderboard.participants.length; i++) {
          const participant = leaderboard.participants[i];
          const user = await User.findById(participant.user);
          
          if (!user) continue;
          
          if (i < promoteCount && league !== 'Grandmaster') {
            // Promote
            const leagueIndex = leagues.indexOf(league);
            if (leagueIndex < leagues.length - 1) {
              user.currentLeague = leagues[leagueIndex + 1];
              promoted.push(user._id);
              console.log(`⬆️ ${user.hunterName} promoted to ${user.currentLeague}`);
            }
          } else if (i >= leaderboard.participants.length - demoteCount && league !== 'Bronze') {
            // Demote
            const leagueIndex = leagues.indexOf(league);
            if (leagueIndex > 0) {
              user.currentLeague = leagues[leagueIndex - 1];
              demoted.push(user._id);
              console.log(`⬇️ ${user.hunterName} demoted to ${user.currentLeague}`);
            }
          }
          
          // Reset weekly XP
          user.weeklyXP = 0;
          await user.save();
        }
        
        // Update leaderboard results
        leaderboard.status = 'completed';
        leaderboard.results = {
          promoted,
          demoted,
          maintained: leaderboard.participants
            .filter(p => !promoted.includes(p.user) && !demoted.includes(p.user))
            .map(p => p.user),
        };
        await leaderboard.save();
      }
      
      console.log('✅ Weekly reset completed');
    } catch (error) {
      console.error('❌ Weekly reset error:', error);
    }
  });
};

/**
 * Perfect Day Check (runs at 11:59 PM)
 * Check if user completed all quests today
 */
const setupPerfectDayCheck = () => {
  cron.schedule('59 23 * * *', async () => {
    console.log('🏆 Checking for perfect days...');
    
    try {
      const users = await User.find({});
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      for (const user of users) {
        const todayQuests = await Quest.find({
          user: user._id,
          questDate: {
            $gte: today,
            $lt: tomorrow,
          },
        });
        
        if (todayQuests.length === 0) continue;
        
        const allCompleted = todayQuests.every(q => q.status === 'completed');
        
        if (allCompleted) {
          user.perfectDays += 1;
          await user.save();
          console.log(`⭐ ${user.hunterName} achieved a perfect day! (${user.perfectDays} total)`);
        }
      }
      
      console.log('✅ Perfect day check completed');
    } catch (error) {
      console.error('❌ Perfect day check error:', error);
    }
  });
};

const setupScheduledJobs = () => {
  setupDailyTasks();
  setupWeeklyTasks();
  setupPerfectDayCheck();
  console.log('⏰ Scheduled jobs initialized');
};

module.exports = setupScheduledJobs;
