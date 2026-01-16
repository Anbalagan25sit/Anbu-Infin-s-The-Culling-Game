/**
 * 🎮 THE CULLING GAME - CURSED ENERGY & SORCERER GRADE SYSTEM
 * Inspired by Jujutsu Kaisen progression mechanics
 * 
 * FORMULAS:
 * - Level from CE: level = floor(0.3 * sqrt(totalXP))
 * - CE for Level: xpRequired = ceil((level / 0.3)^2)
 * - Streak Multiplier: 1 + (streakDays * 0.05), max 2.5x
 * - CE Decay on miss: -5% of total CE, min 0
 * 
 * GRADE THRESHOLDS (Cursed Energy):
 * Grade 4: 0 - 500
 * Grade 3: 500 - 1,500
 * Grade 2: 1,500 - 4,000
 * Semi-Grade 1: 4,000 - 8,000
 * Grade 1: 8,000 - 15,000
 * Special Grade: 15,000 - 30,000
 * Transcendent: 30,000+
 */

// Sorcerer Grade thresholds and benefits (based on Cursed Energy / XP)
const RANKS = {
  E: {
    name: 'Grade 4 Sorcerer',
    minXP: 0,
    maxXP: 500,
    color: '#6b7280',
    maxHabits: 5,
    xpMultiplier: 1.0,
    aura: null,
    title: 'Awakened Sorcerer',
  },
  D: {
    name: 'Grade 3 Sorcerer',
    minXP: 500,
    maxXP: 1500,
    color: '#22c55e',
    maxHabits: 6,
    xpMultiplier: 1.1,
    aura: 'green-glow',
    title: 'Consistent Sorcerer',
  },
  C: {
    name: 'Grade 2 Sorcerer',
    minXP: 1500,
    maxXP: 4000,
    color: '#3b82f6',
    maxHabits: 8,
    xpMultiplier: 1.2,
    aura: 'blue-glow',
    title: 'Disciplined Sorcerer',
  },
  B: {
    name: 'Semi-Grade 1 Sorcerer',
    minXP: 4000,
    maxXP: 8000,
    color: '#a855f7',
    maxHabits: 10,
    xpMultiplier: 1.35,
    aura: 'purple-glow',
    title: 'Advanced Sorcerer',
  },
  A: {
    name: 'Grade 1 Sorcerer',
    minXP: 8000,
    maxXP: 15000,
    color: '#dc2626',
    maxHabits: 12,
    xpMultiplier: 1.5,
    aura: 'red-glow',
    title: 'Elite Sorcerer',
  },
  S: {
    name: 'Special Grade',
    minXP: 15000,
    maxXP: 30000,
    color: '#dc2626',
    maxHabits: 15,
    xpMultiplier: 1.75,
    aura: 'special-glow',
    title: 'Special Grade Sorcerer',
  },
  NATIONAL: {
    name: 'Transcendent',
    minXP: 30000,
    maxXP: Infinity,
    color: '#7c2d12',
    maxHabits: 20,
    xpMultiplier: 2.0,
    aura: 'transcendent-glow',
    title: 'Beyond Special Grade',
  },
};

// Difficulty XP rewards (Cursed Energy)
const DIFFICULTY_XP = {
  E: 10,   // Weak Curse
  D: 25,   // Low Curse
  C: 50,   // Mid Curse
  B: 100,  // High Curse
  A: 200,  // Very High Curse
  S: 500,  // Disaster Curse
};

// Cursed Energy Calculation Functions
const calculateLevel = (totalXP) => {
  return Math.floor(0.3 * Math.sqrt(totalXP));
};

const calculateXPForLevel = (level) => {
  return Math.ceil(Math.pow(level / 0.3, 2));
};

const calculateXPProgress = (totalXP) => {
  const currentLevel = calculateLevel(totalXP);
  const currentLevelXP = calculateXPForLevel(currentLevel);
  const nextLevelXP = calculateXPForLevel(currentLevel + 1);
  const xpInCurrentLevel = totalXP - currentLevelXP;
  const xpNeededForNext = nextLevelXP - currentLevelXP;
  
  return {
    level: currentLevel,
    currentXP: xpInCurrentLevel,
    requiredXP: xpNeededForNext,
    percentage: (xpInCurrentLevel / xpNeededForNext) * 100,
    totalXP,
  };
};

const getRankFromLevel = (level, totalXP = 0) => {
  // Use XP-based thresholds for grade determination
  for (const [key, rank] of Object.entries(RANKS)) {
    if (totalXP >= rank.minXP && totalXP < rank.maxXP) {
      return { key, ...rank };
    }
  }
  // Default to Grade 4
  return { key: 'E', ...RANKS.E };
};

// Get rank from XP directly
const getRankFromXP = (totalXP) => {
  if (totalXP >= 30000) return { key: 'NATIONAL', ...RANKS.NATIONAL };
  if (totalXP >= 15000) return { key: 'S', ...RANKS.S };
  if (totalXP >= 8000) return { key: 'A', ...RANKS.A };
  if (totalXP >= 4000) return { key: 'B', ...RANKS.B };
  if (totalXP >= 1500) return { key: 'C', ...RANKS.C };
  if (totalXP >= 500) return { key: 'D', ...RANKS.D };
  return { key: 'E', ...RANKS.E };
};

// Streak System
const calculateStreakMultiplier = (streakDays) => {
  const multiplier = 1 + (streakDays * 0.05);
  return Math.min(multiplier, 2.5); // Cap at 2.5x
};

const calculateStreakBonus = (baseXP, streakDays) => {
  const multiplier = calculateStreakMultiplier(streakDays);
  return Math.floor(baseXP * multiplier);
};

// Penalty System
const calculateXPDecay = (totalXP, missedDays = 1) => {
  const decayRate = 0.05 * missedDays; // 5% per missed day
  const decay = Math.floor(totalXP * decayRate);
  return Math.max(0, totalXP - decay);
};

// Grace Token System
const calculateGraceTokens = (totalStreakDays) => {
  return Math.floor(totalStreakDays / 7); // 1 token per 7-day streak
};

// Title System
const TITLES = {
  'first-quest': { name: 'Awakened', description: 'Completed your first quest', icon: '⚡' },
  'streak-7': { name: 'Consistent', description: '7-day streak achieved', icon: '🔥' },
  'streak-30': { name: 'Iron Will', description: '30-day streak achieved', icon: '💪' },
  'streak-100': { name: 'Unbroken', description: '100-day streak achieved', icon: '⭐' },
  'rank-d': { name: 'Rising Hunter', description: 'Reached D-Rank', icon: '🌱' },
  'rank-c': { name: 'Skilled Hunter', description: 'Reached C-Rank', icon: '💎' },
  'rank-b': { name: 'Elite Force', description: 'Reached B-Rank', icon: '🔮' },
  'rank-a': { name: 'Guild Master', description: 'Reached A-Rank', icon: '👑' },
  'rank-s': { name: 'Shadow Monarch', description: 'Reached S-Rank', icon: '🖤' },
  'rank-national': { name: 'Absolute Being', description: 'Reached National Level', icon: '🌟' },
  'habits-10': { name: 'Quest Collector', description: 'Created 10 habits', icon: '📜' },
  'xp-10000': { name: 'Power Surge', description: 'Accumulated 10,000 XP', icon: '⚡' },
  'xp-100000': { name: 'Limitless', description: 'Accumulated 100,000 XP', icon: '🌌' },
  'perfect-week': { name: 'Perfect Week', description: 'Completed all quests for 7 days', icon: '✨' },
  'early-bird': { name: 'Early Bird', description: 'Complete quest before 6 AM', icon: '🌅' },
  'night-owl': { name: 'Night Owl', description: 'Complete quest after midnight', icon: '🦉' },
};

// Shadow Buffs (temporary power-ups for consistency)
const SHADOW_BUFFS = {
  'shadow-extract': {
    name: 'Shadow Extract',
    description: '+10% XP for 24 hours',
    xpBonus: 0.1,
    duration: 24 * 60 * 60 * 1000,
    trigger: 'complete-5-quests-in-day',
  },
  'arise': {
    name: 'Arise',
    description: '+25% XP for next quest',
    xpBonus: 0.25,
    duration: null,
    trigger: 'rank-up',
  },
  'monarchs-domain': {
    name: "Monarch's Domain",
    description: '+50% XP for all quests today',
    xpBonus: 0.5,
    duration: 24 * 60 * 60 * 1000,
    trigger: 'perfect-week',
  },
  'shadow-army': {
    name: 'Shadow Army',
    description: 'Double streak multiplier for 3 days',
    streakMultiplier: 2,
    duration: 3 * 24 * 60 * 60 * 1000,
    trigger: 'streak-30',
  },
};

module.exports = {
  RANKS,
  DIFFICULTY_XP,
  TITLES,
  SHADOW_BUFFS,
  calculateLevel,
  calculateXPForLevel,
  calculateXPProgress,
  getRankFromLevel,
  getRankFromXP,
  calculateStreakMultiplier,
  calculateStreakBonus,
  calculateXPDecay,
  calculateGraceTokens,
};
