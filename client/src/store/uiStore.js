import { create } from 'zustand';

const useUIStore = create((set) => ({
  // Level up modal
  levelUpData: null,
  showLevelUp: false,
  
  // Rank up modal
  rankUpData: null,
  showRankUp: false,
  
  // Title unlock modal
  newTitles: [],
  showTitleUnlock: false,
  
  // Toast notifications
  toasts: [],
  
  // Sidebar state
  sidebarOpen: true,
  
  // Actions
  setLevelUp: (data) => set({ levelUpData: data, showLevelUp: true }),
  closeLevelUp: () => set({ showLevelUp: false, levelUpData: null }),
  
  setRankUp: (data) => set({ rankUpData: data, showRankUp: true }),
  closeRankUp: () => set({ showRankUp: false, rankUpData: null }),
  
  setTitleUnlock: (titles) => set({ newTitles: titles, showTitleUnlock: true }),
  closeTitleUnlock: () => set({ showTitleUnlock: false, newTitles: [] }),
  
  addToast: (toast) => set((state) => ({
    toasts: [...state.toasts, { id: Date.now(), ...toast }],
  })),
  removeToast: (id) => set((state) => ({
    toasts: state.toasts.filter((t) => t.id !== id),
  })),
  
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
}));

export default useUIStore;
