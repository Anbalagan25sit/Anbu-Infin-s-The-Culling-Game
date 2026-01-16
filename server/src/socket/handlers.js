const { socketAuth } = require('../middleware/auth');
const User = require('../models/User');

const setupSocketHandlers = (io) => {
  // Authentication middleware
  io.use(socketAuth);

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    console.log(`⚔️  Hunter connected: ${socket.user.hunterName}`);

    // Join personal room
    socket.join(userId);

    // Join friends' rooms for notifications
    socket.user.friends.forEach(friendId => {
      socket.join(`friend:${friendId}`);
    });

    // Join league room
    socket.join(`league:${socket.user.currentLeague}`);

    // Handle joining specific rooms
    socket.on('join:room', (room) => {
      socket.join(room);
    });

    socket.on('leave:room', (room) => {
      socket.leave(room);
    });

    // Real-time XP updates
    socket.on('quest:complete', async (data) => {
      // This is handled by the API, but we can emit to friends
      const user = await User.findById(userId)
        .populate('friends', 'username hunterName');
      
      user.friends.forEach(friend => {
        io.to(friend._id.toString()).emit('friend:activity', {
          type: 'quest_complete',
          friend: {
            id: userId,
            name: socket.user.hunterName,
          },
          data,
        });
      });
    });

    // Typing indicator for future chat feature
    socket.on('typing:start', (data) => {
      socket.to(data.room).emit('user:typing', {
        userId,
        userName: socket.user.hunterName,
      });
    });

    socket.on('typing:stop', (data) => {
      socket.to(data.room).emit('user:stopTyping', {
        userId,
      });
    });

    // Presence updates
    socket.on('status:update', async (status) => {
      socket.user.friends.forEach(friendId => {
        io.to(friendId.toString()).emit('friend:status', {
          friendId: userId,
          status,
        });
      });
    });

    // Request leaderboard updates
    socket.on('leaderboard:subscribe', (league) => {
      socket.join(`leaderboard:${league}`);
    });

    socket.on('leaderboard:unsubscribe', (league) => {
      socket.leave(`leaderboard:${league}`);
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`⚔️  Hunter disconnected: ${socket.user.hunterName}`);
      
      // Notify friends of offline status
      socket.user.friends.forEach(friendId => {
        io.to(friendId.toString()).emit('friend:status', {
          friendId: userId,
          status: 'offline',
        });
      });
    });
  });

  // Helper function to emit to user
  io.emitToUser = (userId, event, data) => {
    io.to(userId.toString()).emit(event, data);
  };

  // Helper function to emit to league
  io.emitToLeague = (league, event, data) => {
    io.to(`league:${league}`).emit(event, data);
  };

  return io;
};

module.exports = setupSocketHandlers;
