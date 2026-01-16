import { create } from 'zustand';
import api from '../utils/api';

const useHabitStore = create((set, get) => ({
  habits: [],
  isLoading: false,
  error: null,
  
  // Fetch all habits
  fetchHabits: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/habits', { params });
      set({ habits: response.data.habits, isLoading: false });
    } catch (error) {
      set({
        error: error.response?.data?.error || 'Failed to fetch habits',
        isLoading: false,
      });
    }
  },
  
  // Create a new habit
  createHabit: async (habitData) => {
    try {
      const response = await api.post('/habits', habitData);
      set((state) => ({
        habits: [response.data.habit, ...state.habits],
      }));
      return { success: true, habit: response.data.habit };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to create habit',
      };
    }
  },
  
  // Update a habit
  updateHabit: async (habitId, updates) => {
    try {
      const response = await api.put(`/habits/${habitId}`, updates);
      set((state) => ({
        habits: state.habits.map((h) =>
          h._id === habitId ? response.data.habit : h
        ),
      }));
      return { success: true, habit: response.data.habit };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to update habit',
      };
    }
  },
  
  // Delete (archive) a habit
  deleteHabit: async (habitId) => {
    try {
      await api.delete(`/habits/${habitId}`);
      set((state) => ({
        habits: state.habits.filter((h) => h._id !== habitId),
      }));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to delete habit',
      };
    }
  },
  
  // Pause/unpause a habit
  togglePause: async (habitId) => {
    try {
      const response = await api.post(`/habits/${habitId}/pause`);
      set((state) => ({
        habits: state.habits.map((h) =>
          h._id === habitId ? response.data.habit : h
        ),
      }));
      return { success: true, habit: response.data.habit };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to toggle habit pause',
      };
    }
  },
  
  // Restore archived habit
  restoreHabit: async (habitId) => {
    try {
      const response = await api.post(`/habits/${habitId}/restore`);
      set((state) => ({
        habits: state.habits.map((h) =>
          h._id === habitId ? response.data.habit : h
        ),
      }));
      return { success: true, habit: response.data.habit };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to restore habit',
      };
    }
  },
  
  clearError: () => set({ error: null }),
}));

export default useHabitStore;
