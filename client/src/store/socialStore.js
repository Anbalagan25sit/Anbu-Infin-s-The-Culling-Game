import { create } from 'zustand';
import api from '../utils/api';

const useSocialStore = create((set, get) => ({
  friends: [],
  friendRequests: [],
  searchResults: [],
  leaderboard: [],
  leaderboardMeta: null,
  activity: [],
  comparisonData: null,
  isLoading: false,
  
  // Fetch friends list
  fetchFriends: async () => {
    try {
      const response = await api.get('/social/friends');
      set({ friends: response.data.friends || [] });
      return { success: true };
    } catch (error) {
      console.error('Failed to fetch friends:', error);
      return { success: false };
    }
  },
  
  // Fetch friend requests
  fetchFriendRequests: async () => {
    try {
      const response = await api.get('/social/friend-requests');
      set({ friendRequests: response.data.requests || [] });
      return { success: true };
    } catch (error) {
      console.error('Failed to fetch friend requests:', error);
      return { success: false };
    }
  },
  
  // Search users
  searchUsers: async (query) => {
    if (!query.trim()) {
      set({ searchResults: [] });
      return;
    }
    
    try {
      const response = await api.get('/social/search', { params: { q: query } });
      set({ searchResults: response.data.users || [] });
    } catch (error) {
      console.error('Failed to search users:', error);
      set({ searchResults: [] });
    }
  },
  
  // Send friend request
  sendFriendRequest: async (userId) => {
    try {
      const response = await api.post(`/social/friend-request/${userId}`);
      // Refresh requests
      get().fetchFriendRequests();
      return { success: true, message: response.data.message };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to send request',
      };
    }
  },
  
  // Respond to friend request (accept/decline)
  respondToFriendRequest: async (requestId, accept) => {
    try {
      const response = await api.post(`/social/friend-request/${requestId}/respond`, {
        accept,
      });
      
      // Remove from pending requests
      set((state) => ({
        friendRequests: state.friendRequests.filter(r => r._id !== requestId),
      }));
      
      // If accepted, refresh friends
      if (accept) {
        get().fetchFriends();
      }
      
      return { success: true, friend: response.data.friend };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to respond to request',
      };
    }
  },
  
  // Remove friend
  removeFriend: async (userId) => {
    try {
      await api.delete(`/social/friend/${userId}`);
      set((state) => ({
        friends: state.friends.filter((f) => f._id !== userId),
      }));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to remove friend',
      };
    }
  },
  
  // Fetch activity feed
  fetchActivity: async () => {
    try {
      const response = await api.get('/social/activity');
      set({ activity: response.data.activities || [] });
      return { success: true };
    } catch (error) {
      console.error('Failed to fetch activity:', error);
      return { success: false };
    }
  },
  
  // Fetch leaderboard
  fetchLeaderboard: async ({ page = 1, limit = 20, league } = {}) => {
    set({ isLoading: true });
    try {
      const params = { page, limit };
      if (league) params.league = league;
      
      const response = await api.get('/social/leaderboard', { params });
      
      set({
        leaderboard: response.data.entries || [],
        leaderboardMeta: {
          total: response.data.total,
          page: response.data.page,
          totalPages: response.data.totalPages,
          userPosition: response.data.userPosition,
        },
        isLoading: false,
      });
      return { success: true };
    } catch (error) {
      set({ isLoading: false });
      console.error('Failed to fetch leaderboard:', error);
      return { success: false };
    }
  },
  
  // Compare XP with friend
  fetchXPComparison: async (friendId, period = 'week') => {
    try {
      const response = await api.get(`/social/compare/${friendId}`, {
        params: { period },
      });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch comparison:', error);
      return null;
    }
  },
  
  // Handle real-time friend activity
  handleFriendActivity: (activity) => {
    set((state) => ({
      activity: [activity, ...state.activity].slice(0, 50),
    }));
  },
  
  // Handle real-time leaderboard update
  handleLeaderboardUpdate: (data) => {
    set((state) => {
      if (!state.leaderboard.length) return state;
      
      const updatedLeaderboard = state.leaderboard.map((entry) =>
        entry.user?._id === data.userId
          ? { ...entry, weeklyXP: data.weeklyXP }
          : entry
      );
      
      // Re-sort by weekly XP
      updatedLeaderboard.sort((a, b) => b.weeklyXP - a.weeklyXP);
      
      // Update positions
      updatedLeaderboard.forEach((entry, index) => {
        entry.previousPosition = entry.position;
        entry.position = index + 1;
      });
      
      return { leaderboard: updatedLeaderboard };
    });
  },
  
  // Clear search results
  clearSearchResults: () => {
    set({ searchResults: [] });
  },
}));

export default useSocialStore;
