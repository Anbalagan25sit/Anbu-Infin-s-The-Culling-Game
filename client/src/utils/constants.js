// JUJUTSU KAISEN RANK SYSTEM
// Rank colors and data - Cursed Energy Based
export const RANKS = {
  E: {
    name: 'Grade 4 Sorcerer',
    shortName: 'Grade 4',
    symbol: 'IV',
    color: '#6b7280',
    bgClass: 'bg-gray-700',
    textClass: 'text-gray-400',
    glowClass: '',
    auraClass: '',
    maxHabits: 5,
    minXP: 0,
    maxXP: 500,
    description: 'Beginner – forming habits',
    rankUpText: 'CURSED ENERGY AWAKENED',
    unlocks: ['Basic habit slots (5)', 'Daily quest access'],
  },
  D: {
    name: 'Grade 3 Sorcerer',
    shortName: 'Grade 3',
    symbol: 'III',
    color: '#22c55e',
    bgClass: 'bg-emerald-700',
    textClass: 'text-emerald-400',
    glowClass: 'shadow-emerald-500/50',
    auraClass: 'aura-grade3',
    maxHabits: 6,
    minXP: 500,
    maxXP: 1500,
    description: 'Consistent learner',
    rankUpText: 'SORCERER GRADE INCREASED',
    unlocks: ['+1 habit slot (6 total)', 'Basic cursed aura effect'],
  },
  C: {
    name: 'Grade 2 Sorcerer',
    shortName: 'Grade 2',
    symbol: 'II',
    color: '#3b82f6',
    bgClass: 'bg-blue-700',
    textClass: 'text-blue-400',
    glowClass: 'shadow-blue-500/50',
    auraClass: 'aura-grade2',
    maxHabits: 8,
    minXP: 1500,
    maxXP: 4000,
    description: 'Strong discipline',
    rankUpText: 'CURSED ENERGY INTENSIFYING',
    unlocks: ['+2 habit slots (8 total)', 'Weekly bonus CE rewards'],
  },
  B: {
    name: 'Semi-Grade 1 Sorcerer',
    shortName: 'Semi-Grade 1',
    symbol: 'S1',
    color: '#a855f7',
    bgClass: 'bg-purple-700',
    textClass: 'text-purple-400',
    glowClass: 'shadow-purple-500/50',
    auraClass: 'aura-semi1',
    maxHabits: 10,
    minXP: 4000,
    maxXP: 8000,
    description: 'Advanced self-control',
    rankUpText: 'APPROACHING ELITE STATUS',
    unlocks: ['+2 habit slots (10 total)', 'Streak multiplier (1.5x)'],
  },
  A: {
    name: 'Grade 1 Sorcerer',
    shortName: 'Grade 1',
    symbol: 'I',
    color: '#dc2626',
    bgClass: 'bg-red-700',
    textClass: 'text-red-400',
    glowClass: 'shadow-red-500/50',
    auraClass: 'aura-grade1',
    maxHabits: 12,
    minXP: 8000,
    maxXP: 15000,
    description: 'Elite consistency',
    rankUpText: 'YOU HAVE REACHED GRADE 1',
    unlocks: ['+2 habit slots (12 total)', 'Advanced habit analytics', 'Red cursed aura'],
  },
  S: {
    name: 'Special Grade',
    shortName: 'Special Grade',
    symbol: 'SP',
    color: '#dc2626',
    bgClass: 'bg-gradient-to-r from-red-700 to-red-900',
    textClass: 'text-red-500',
    glowClass: 'shadow-[0_0_30px_rgba(220,38,38,0.8)]',
    auraClass: 'aura-special',
    maxHabits: 15,
    minXP: 15000,
    maxXP: 30000,
    description: 'Habit master',
    rankUpText: 'SPECIAL GRADE THREAT DETECTED',
    unlocks: ['+3 habit slots (15 total)', 'Visual cursed aura effect', 'Prestige badge', 'Domain animation'],
  },
  NATIONAL: {
    name: 'Transcendent',
    shortName: 'Transcendent',
    symbol: '☠',
    color: '#7c2d12',
    bgClass: 'bg-gradient-to-r from-red-900 via-black to-red-900',
    textClass: 'text-red-400',
    glowClass: 'transcendent-glow',
    auraClass: 'aura-transcendent',
    maxHabits: 20,
    minXP: 30000,
    maxXP: Infinity,
    description: 'Beyond Special Grade – Legendary discipline',
    rankUpText: 'CURSED ENERGY THRESHOLD BREACHED',
    unlocks: ['+5 habit slots (20 total)', 'Custom themes', 'Legacy stats', 'Transcendent aura', 'Domain Expansion badge'],
  },
};

// Cursed Energy (XP) Difficulty values
export const DIFFICULTY_XP = {
  E: 10,
  D: 25,
  C: 50,
  B: 100,
  A: 200,
  S: 500,
};

// Difficulty labels in JJK style
export const DIFFICULTY_LABELS = {
  E: 'Weak Curse',
  D: 'Low Curse',
  C: 'Mid Curse',
  B: 'High Curse',
  A: 'Very High Curse',
  S: 'Disaster Curse',
};

// Category icons - JJK themed
export const CATEGORIES = {
  fitness: { icon: '👊', label: 'Physical Training' },
  learning: { icon: '📜', label: 'Cursed Knowledge' },
  health: { icon: '❤️‍🔥', label: 'Vitality' },
  productivity: { icon: '⚡', label: 'Cursed Energy' },
  mindfulness: { icon: '🧘', label: 'Domain Control' },
  social: { icon: '👥', label: 'Binding Vows' },
  creative: { icon: '🎭', label: 'Cursed Technique' },
  other: { icon: '☠️', label: 'Exorcism' },
};

// Days of week
export const DAYS = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
];

// Get Sorcerer Grade from Cursed Energy (XP)
export const getRankFromXP = (totalXP) => {
  if (totalXP >= 30000) return { key: 'NATIONAL', ...RANKS.NATIONAL };
  if (totalXP >= 15000) return { key: 'S', ...RANKS.S };
  if (totalXP >= 8000) return { key: 'A', ...RANKS.A };
  if (totalXP >= 4000) return { key: 'B', ...RANKS.B };
  if (totalXP >= 1500) return { key: 'C', ...RANKS.C };
  if (totalXP >= 500) return { key: 'D', ...RANKS.D };
  return { key: 'E', ...RANKS.E };
};

// Calculate progress to next grade
export const getGradeProgress = (totalXP) => {
  const currentRank = getRankFromXP(totalXP);
  const xpInGrade = totalXP - currentRank.minXP;
  const xpNeededForGrade = currentRank.maxXP - currentRank.minXP;
  const percentage = currentRank.maxXP === Infinity 
    ? 100 
    : Math.min((xpInGrade / xpNeededForGrade) * 100, 100);
  
  return {
    currentRank,
    xpInGrade,
    xpNeededForGrade: currentRank.maxXP === Infinity ? 'MAX' : xpNeededForGrade,
    percentage,
    xpToNextGrade: currentRank.maxXP === Infinity ? 0 : currentRank.maxXP - totalXP,
  };
};

// Format large numbers
export const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

// Format date
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

// Format relative time
export const formatRelativeTime = (date) => {
  const now = new Date();
  const diff = now - new Date(date);
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  
  return formatDate(date);
};

// Habit icons
export const HABIT_ICONS = [
  '⚔️', '🏃', '📚', '💪', '🧘', '🎯', '🔥', '⭐',
  '💎', '🌟', '🏆', '🎮', '💻', '✍️', '🎨', '🎵',
  '🍎', '💤', '🧠', '💡', '🌱', '🔮', '👑', '🛡️',
];

// League tiers for leaderboard
export const LEAGUE_TIERS = {
  bronze: {
    label: 'Bronze',
    icon: '🥉',
    color: '#cd7f32',
    minXP: 0,
  },
  silver: {
    label: 'Silver',
    icon: '🥈',
    color: '#c0c0c0',
    minXP: 1000,
  },
  gold: {
    label: 'Gold',
    icon: '🥇',
    color: '#ffd700',
    minXP: 5000,
  },
  platinum: {
    label: 'Platinum',
    icon: '💠',
    color: '#00d4ff',
    minXP: 15000,
  },
  diamond: {
    label: 'Diamond',
    icon: '💎',
    color: '#b9f2ff',
    minXP: 50000,
  },
  grandmaster: {
    label: 'Grandmaster',
    icon: '👑',
    color: '#ff4500',
    minXP: 150000,
  },
};

// Titles and their requirements - JJK Themed
export const TITLES = {
  rookie: {
    name: 'Cursed Child',
    icon: '👁️',
    description: 'Complete your first quest',
    requirement: { type: 'completions', value: 1 },
  },
  consistent: {
    name: 'Binding Vow Keeper',
    icon: '🔗',
    description: '7 day streak',
    requirement: { type: 'streak', value: 7 },
  },
  dedicated: {
    name: 'Cursed Corpse',
    icon: '🎭',
    description: '30 day streak',
    requirement: { type: 'streak', value: 30 },
  },
  unstoppable: {
    name: 'Limitless',
    icon: '♾️',
    description: '100 day streak',
    requirement: { type: 'streak', value: 100 },
  },
  centurion: {
    name: 'Curse Breaker',
    icon: '💀',
    description: 'Complete 100 quests',
    requirement: { type: 'completions', value: 100 },
  },
  thousand: {
    name: 'Demon Slayer',
    icon: '☠️',
    description: 'Complete 1000 quests',
    requirement: { type: 'completions', value: 1000 },
  },
  xpHunter: {
    name: 'Cursed Energy Vessel',
    icon: '🩸',
    description: 'Earn 10,000 total XP',
    requirement: { type: 'totalXP', value: 10000 },
  },
  elite: {
    name: 'Six Eyes Bearer',
    icon: '👁️‍🗨️',
    description: 'Earn 100,000 total XP',
    requirement: { type: 'totalXP', value: 100000 },
  },
  shadowMonarch: {
    name: 'King of Curses',
    icon: '👑',
    description: 'Reach Transcendent rank',
    requirement: { type: 'rank', value: 'NATIONAL' },
  },
  earlyBird: {
    name: 'Dawn Exorcist',
    icon: '🌅',
    description: 'Complete a quest before 6 AM',
    requirement: { type: 'special', value: 'earlyBird' },
  },
  nightOwl: {
    name: 'Midnight Sorcerer',
    icon: '🌙',
    description: 'Complete a quest after midnight',
    requirement: { type: 'special', value: 'nightOwl' },
  },
  perfectWeek: {
    name: 'Domain Master',
    icon: '🔮',
    description: 'Complete all daily quests for 7 days',
    requirement: { type: 'special', value: 'perfectWeek' },
  },
};

// Format time ago helper
export const formatTimeAgo = (date) => {
  if (!date) return '';
  const now = new Date();
  const past = new Date(date);
  const diff = now - past;
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  
  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  if (weeks < 4) return `${weeks}w ago`;
  if (months < 12) return `${months}mo ago`;
  
  return past.toLocaleDateString();
};
