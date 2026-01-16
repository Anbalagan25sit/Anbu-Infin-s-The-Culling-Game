import { io } from 'socket.io-client';
import useAuthStore from '../store/authStore';
import useQuestStore from '../store/questStore';
import useSocialStore from '../store/socialStore';
import useUIStore from '../store/uiStore';

let socket = null;

export const connectSocket = () => {
  const token = useAuthStore.getState().token;
  
  if (!token) return null;
  
  socket = io('/', {
    auth: { token },
    transports: ['websocket'],
  });
  
  socket.on('connect', () => {
    console.log('⚔️ Connected to Hunter Quest server');
  });
  
  socket.on('disconnect', () => {
    console.log('⚔️ Disconnected from server');
  });
  
  // Quest events
  socket.on('quest:completed', (data) => {
    console.log('Quest completed:', data);
  });
  
  // Level up event
  socket.on('level:up', (data) => {
    useUIStore.getState().setLevelUp(data);
  });
  
  // Rank up event
  socket.on('rank:up', (data) => {
    useUIStore.getState().setRankUp(data);
  });
  
  // Title unlock event
  socket.on('title:unlocked', (titles) => {
    useUIStore.getState().setTitleUnlock(titles);
  });
  
  // Friend events
  socket.on('friend:request', (data) => {
    useSocialStore.getState().fetchFriends();
    useUIStore.getState().addToast({
      type: 'info',
      message: `${data.from.hunterName} sent you a friend request!`,
    });
  });
  
  socket.on('friend:added', (friend) => {
    useSocialStore.getState().fetchFriends();
    useUIStore.getState().addToast({
      type: 'success',
      message: `You are now friends with ${friend.hunterName}!`,
    });
  });
  
  socket.on('friend:rankUp', (data) => {
    useUIStore.getState().addToast({
      type: 'info',
      message: `${data.friendName} ranked up to ${data.newRank}!`,
    });
  });
  
  socket.on('friend:activity', (activity) => {
    useSocialStore.getState().handleFriendActivity(activity);
  });
  
  // Leaderboard updates
  socket.on('leaderboard:update', (data) => {
    useSocialStore.getState().handleLeaderboardUpdate(data);
  });
  
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;

export default { connectSocket, disconnectSocket, getSocket };
