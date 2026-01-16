import { create } from 'zustand';
import api from '../utils/api';

const useQuestStore = create((set, get) => ({
  quests: [],
  stats: {
    total: 0,
    completed: 0,
    pending: 0,
    progress: 0,
    totalXPAvailable: 0,
    xpEarnedToday: 0,
  },
  isLoading: false,
  error: null,
  
  // Completion animation state
  completingQuestId: null,
  xpGainAnimation: null,
  
  // Fetch today's quests
  fetchTodayQuests: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/quests/today');
      set({
        quests: response.data.quests,
        stats: response.data.stats,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to fetch quests',
        isLoading: false,
      });
    }
  },
  
  // Complete a quest
  completeQuest: async (questId) => {
    set({ completingQuestId: questId });
    
    try {
      const response = await api.post(`/quests/${questId}/complete`);
      const { quest, xpGained, user, levelUp, rankUp, newTitles } = response.data;
      
      // Update quest in list
      set((state) => ({
        quests: state.quests.map((q) =>
          q._id === questId ? quest : q
        ),
        stats: {
          ...state.stats,
          completed: state.stats.completed + 1,
          pending: state.stats.pending - 1,
          progress: ((state.stats.completed + 1) / state.stats.total) * 100,
          xpEarnedToday: state.stats.xpEarnedToday + xpGained.total,
        },
        xpGainAnimation: {
          questId,
          xp: xpGained.total,
          bonus: xpGained.bonus,
        },
      }));
      
      // Clear animation after delay
      setTimeout(() => {
        set({ xpGainAnimation: null, completingQuestId: null });
      }, 1500);
      
      return {
        success: true,
        xpGained,
        user,
        levelUp,
        rankUp,
        newTitles,
      };
    } catch (error) {
      set({ completingQuestId: null });
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to complete quest',
      };
    }
  },
  
  // Skip quest with grace token
  skipQuest: async (questId) => {
    try {
      const response = await api.post(`/quests/${questId}/skip`);
      
      set((state) => ({
        quests: state.quests.map((q) =>
          q._id === questId ? { ...q, status: 'skipped' } : q
        ),
        stats: {
          ...state.stats,
          pending: state.stats.pending - 1,
        },
      }));
      
      return { success: true, graceTokensRemaining: response.data.graceTokensRemaining };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to skip quest',
      };
    }
  },
  
  // Get quest history
  fetchHistory: async (params = {}) => {
    try {
      const response = await api.get('/quests/history', { params });
      return response.data.quests;
    } catch (error) {
      return [];
    }
  },
  
  clearError: () => set({ error: null }),
}));

export default useQuestStore;
