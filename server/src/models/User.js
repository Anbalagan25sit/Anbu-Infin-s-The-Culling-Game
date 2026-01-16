const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  // Basic Info
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters'],
    maxlength: [20, 'Username cannot exceed 20 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please use a valid email address'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false,
  },
  avatar: {
    type: String,
    default: 'default-hunter.png',
  },
  
  // Hunter Stats
  hunterName: {
    type: String,
    default: function() { return this.username; },
  },
  totalXP: {
    type: Number,
    default: 0,
  },
  level: {
    type: Number,
    default: 1,
  },
  rank: {
    type: String,
    enum: ['E', 'D', 'C', 'B', 'A', 'S', 'NATIONAL'],
    default: 'E',
  },
  
  // Streak System
  currentStreak: {
    type: Number,
    default: 0,
  },
  longestStreak: {
    type: Number,
    default: 0,
  },
  lastActiveDate: {
    type: Date,
    default: null,
  },
  graceTokens: {
    type: Number,
    default: 0,
  },
  
  // Achievements & Titles
  titles: [{
    titleId: String,
    unlockedAt: { type: Date, default: Date.now },
  }],
  activeTitle: {
    type: String,
    default: 'first-quest',
  },
  
  // Shadow Buffs
  activeBuffs: [{
    buffId: String,
    activatedAt: Date,
    expiresAt: Date,
  }],
  
  // Social
  friends: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  friendRequests: {
    sent: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    received: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
  },
  
  // Stats
  totalQuestsCompleted: {
    type: Number,
    default: 0,
  },
  totalHabitsCreated: {
    type: Number,
    default: 0,
  },
  perfectDays: {
    type: Number,
    default: 0,
  },
  
  // Weekly League
  weeklyXP: {
    type: Number,
    default: 0,
  },
  currentLeague: {
    type: String,
    enum: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master', 'Grandmaster'],
    default: 'Bronze',
  },
  leagueRank: {
    type: Number,
    default: 0,
  },
  
  // Settings
  notifications: {
    questReminders: { type: Boolean, default: true },
    friendActivity: { type: Boolean, default: true },
    rankUp: { type: Boolean, default: true },
  },
  timezone: {
    type: String,
    default: 'UTC',
  },
  
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Update timestamp
userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Sign JWT and return
userSchema.methods.getSignedJwtToken = function() {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// Match password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Get public profile
userSchema.methods.getPublicProfile = function() {
  return {
    _id: this._id,
    username: this.username,
    hunterName: this.hunterName,
    avatar: this.avatar,
    totalXP: this.totalXP,
    level: this.level,
    rank: this.rank,
    currentStreak: this.currentStreak,
    longestStreak: this.longestStreak,
    activeTitle: this.activeTitle,
    titles: this.titles,
    totalQuestsCompleted: this.totalQuestsCompleted,
    currentLeague: this.currentLeague,
    weeklyXP: this.weeklyXP,
  };
};

module.exports = mongoose.model('User', userSchema);
