const express = require('express');
const { body, validationResult } = require('express-validator');
const { Habit, Quest } = require('../models');
const { protect } = require('../middleware/auth');
const { RANKS, getRankFromLevel } = require('../utils/gameSystem');

const router = express.Router();

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array(),
    });
  }
  next();
};

// @route   GET /api/habits
// @desc    Get all habits for current user
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { includeArchived, category } = req.query;
    
    const query = { user: req.user._id };
    
    if (includeArchived !== 'true') {
      query.isArchived = false;
    }
    
    if (category && category !== 'all') {
      query.category = category;
    }

    const habits = await Habit.find(query)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: habits.length,
      habits,
    });
  } catch (error) {
    console.error('Get habits error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   GET /api/habits/:id
// @desc    Get single habit
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!habit) {
      return res.status(404).json({
        success: false,
        error: 'Habit not found',
      });
    }

    res.json({
      success: true,
      habit,
    });
  } catch (error) {
    console.error('Get habit error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   POST /api/habits
// @desc    Create a new habit
// @access  Private
router.post(
  '/',
  protect,
  [
    body('name')
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Habit name is required (max 100 chars)'),
    body('difficulty')
      .isIn(['E', 'D', 'C', 'B', 'A', 'S'])
      .withMessage('Invalid difficulty rank'),
    body('frequency')
      .optional()
      .isIn(['daily', 'weekly', 'custom'])
      .withMessage('Invalid frequency'),
  ],
  validate,
  async (req, res) => {
    try {
      // Check habit limit based on rank
      const rank = getRankFromLevel(req.user.level);
      const habitCount = await Habit.countDocuments({
        user: req.user._id,
        isArchived: false,
      });

      if (habitCount >= rank.maxHabits) {
        return res.status(400).json({
          success: false,
          error: `You've reached the maximum habit limit (${rank.maxHabits}) for your rank. Rank up to unlock more slots!`,
        });
      }

      const {
        name,
        description,
        icon,
        difficulty,
        frequency,
        customDays,
        timesPerWeek,
        customXP,
        category,
        tags,
      } = req.body;

      const habit = await Habit.create({
        user: req.user._id,
        name,
        description,
        icon: icon || '⚔️',
        difficulty,
        frequency: frequency || 'daily',
        customDays: customDays || [],
        timesPerWeek: timesPerWeek || 1,
        customXP,
        category: category || 'other',
        tags: tags || [],
      });

      // Update user stats
      req.user.totalHabitsCreated += 1;
      await req.user.save();

      // Emit socket event for real-time update
      if (req.io) {
        req.io.to(req.user._id.toString()).emit('habit:created', habit);
      }

      res.status(201).json({
        success: true,
        habit,
      });
    } catch (error) {
      console.error('Create habit error:', error);
      res.status(500).json({
        success: false,
        error: 'Server error',
      });
    }
  }
);

// @route   PUT /api/habits/:id
// @desc    Update a habit
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let habit = await Habit.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!habit) {
      return res.status(404).json({
        success: false,
        error: 'Habit not found',
      });
    }

    const allowedUpdates = [
      'name',
      'description',
      'icon',
      'difficulty',
      'frequency',
      'customDays',
      'timesPerWeek',
      'customXP',
      'category',
      'tags',
    ];

    const updates = {};
    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    habit = await Habit.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    // Emit socket event
    if (req.io) {
      req.io.to(req.user._id.toString()).emit('habit:updated', habit);
    }

    res.json({
      success: true,
      habit,
    });
  } catch (error) {
    console.error('Update habit error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   DELETE /api/habits/:id
// @desc    Delete a habit (soft delete - archive)
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!habit) {
      return res.status(404).json({
        success: false,
        error: 'Habit not found',
      });
    }

    // Soft delete (archive)
    habit.isArchived = true;
    habit.archivedAt = Date.now();
    await habit.save();

    // Emit socket event
    if (req.io) {
      req.io.to(req.user._id.toString()).emit('habit:deleted', { habitId: habit._id });
    }

    res.json({
      success: true,
      message: 'Habit archived successfully',
    });
  } catch (error) {
    console.error('Delete habit error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   POST /api/habits/:id/pause
// @desc    Pause/unpause a habit
// @access  Private
router.post('/:id/pause', protect, async (req, res) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!habit) {
      return res.status(404).json({
        success: false,
        error: 'Habit not found',
      });
    }

    habit.isPaused = !habit.isPaused;
    habit.pausedAt = habit.isPaused ? Date.now() : null;
    await habit.save();

    res.json({
      success: true,
      habit,
      message: habit.isPaused ? 'Habit paused' : 'Habit resumed',
    });
  } catch (error) {
    console.error('Pause habit error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

// @route   POST /api/habits/:id/restore
// @desc    Restore an archived habit
// @access  Private
router.post('/:id/restore', protect, async (req, res) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      user: req.user._id,
      isArchived: true,
    });

    if (!habit) {
      return res.status(404).json({
        success: false,
        error: 'Archived habit not found',
      });
    }

    // Check habit limit
    const rank = getRankFromLevel(req.user.level);
    const habitCount = await Habit.countDocuments({
      user: req.user._id,
      isArchived: false,
    });

    if (habitCount >= rank.maxHabits) {
      return res.status(400).json({
        success: false,
        error: `Cannot restore - you've reached the maximum habit limit (${rank.maxHabits})`,
      });
    }

    habit.isArchived = false;
    habit.archivedAt = null;
    await habit.save();

    res.json({
      success: true,
      habit,
      message: 'Habit restored successfully',
    });
  } catch (error) {
    console.error('Restore habit error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
});

module.exports = router;
