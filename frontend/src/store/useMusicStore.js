import { create } from "zustand";
import { useAuthStore } from "./useAuthStore";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export const useMusicStore = create((set, get) => ({
  roomId: null,
  hostId: null,
  coAdmins: [],
  members: [],
  queue: [],
  isPlaying: false,
  currentTime: 0,
  currentVideo: null,
  activeMusicRooms: [],
  searchResults: [],
  isSearching: false,
  isPlayerOpen: false,
  inviteData: null,
  favorites: [],
  playlists: [],

  setupSocketListeners: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket || socket.hasMusicListeners) return;
    
    socket.hasMusicListeners = true;

    socket.on("updateMusicRooms", (rooms) => {
      set({ activeMusicRooms: rooms });
    });

    socket.on("musicRoomState", (state) => {
      if (get().roomId === state.roomId) {
        set({
          hostId: state.host,
          coAdmins: state.coAdmins || [],
          members: state.members || [],
          queue: state.queue,
          isPlaying: state.isPlaying,
          currentTime: state.currentTime,
          currentVideo: state.currentVideo
        });
      }
    });

    socket.on("musicRoomClosed", (data) => {
      toast(data?.message || "The music room was closed", { icon: "📻" });
      get().leaveRoom();
    });

    socket.on("kickedFromMusicRoom", ({ message }) => {
      toast.error(message || "You were removed from the music room");
      get().leaveRoom();
    });

    socket.on("musicPermissionUpdated", ({ hasPermission }) => {
      if (hasPermission) {
        toast.success("You were granted Co-Admin permissions! You can now control songs and manage members.", { icon: "⭐" });
      } else {
        toast("Your Co-Admin permissions were revoked", { icon: "ℹ️" });
      }
    });

    socket.on("musicRoomInvite", ({ roomId, from, name }) => {
      set({ inviteData: { roomId, from, name } });
    });
  },

  createRoom: () => {
    return new Promise((resolve) => {
      const socket = useAuthStore.getState().socket;
      const authUser = useAuthStore.getState().authUser;
      if (!socket) return resolve(null);
      
      get().setupSocketListeners();
      socket.emit("createMusicRoom", { name: authUser.username, user: authUser }, (response) => {
        set({ 
          roomId: response.roomId, 
          hostId: authUser._id, 
          coAdmins: [],
          members: [{ userId: authUser._id, username: authUser.username, profilePic: authUser.profilePic || "" }],
          isPlayerOpen: true 
        });
        toast.success("Music room created!");
        resolve(response.roomId);
      });
    });
  },

  joinRoom: (roomId) => {
    const socket = useAuthStore.getState().socket;
    const authUser = useAuthStore.getState().authUser;
    if (!socket) return;
    
    get().setupSocketListeners();
    socket.emit("joinMusicRoom", { roomId, user: authUser });
    set({ roomId, isPlayerOpen: true, inviteData: null });
    toast.success("Joined music room");
  },

  leaveRoom: () => {
    const socket = useAuthStore.getState().socket;
    const { roomId } = get();
    if (socket && roomId) {
      socket.emit("leaveMusicRoom", { roomId });
    }
    set({
      roomId: null,
      hostId: null,
      coAdmins: [],
      members: [],
      queue: [],
      isPlaying: false,
      currentTime: 0,
      currentVideo: null,
      isPlayerOpen: false
    });
  },

  searchSongs: async (query) => {
    set({ isSearching: true });
    try {
      const res = await axiosInstance.get(`/music/search?q=${encodeURIComponent(query)}`);
      set({ searchResults: res.data });
    } catch (error) {
      toast.error("Failed to search songs");
      console.error(error);
    } finally {
      set({ isSearching: false });
    }
  },

  fetchFavorites: async () => {
    try {
      const res = await axiosInstance.get('/music/favorites');
      set({ favorites: res.data });
    } catch (error) {
      console.error(error);
    }
  },

  toggleFavorite: async (video) => {
    try {
      const res = await axiosInstance.post('/music/favorites', { video });
      set({ favorites: res.data });
      toast.success("Favorites updated");
    } catch (error) {
      toast.error("Failed to update favorites");
      console.error(error);
    }
  },

  fetchPlaylists: async () => {
    try {
      const res = await axiosInstance.get('/music/playlists');
      set({ playlists: res.data });
    } catch (error) {
      console.error(error);
    }
  },

  createPlaylist: async (name) => {
    try {
      const res = await axiosInstance.post('/music/playlists', { name });
      set({ playlists: res.data });
      toast.success("Playlist created");
    } catch (error) {
      toast.error("Failed to create playlist");
      console.error(error);
    }
  },

  addToPlaylist: async (playlistId, video) => {
    try {
      const res = await axiosInstance.post(`/music/playlists/${playlistId}/songs`, { video });
      set({ playlists: res.data });
      toast.success("Added to playlist");
    } catch (error) {
      toast.error("Failed to add to playlist");
      console.error(error);
    }
  },

  addToQueue: (video) => {
    const socket = useAuthStore.getState().socket;
    const { roomId } = get();
    if (socket && roomId) {
      socket.emit("addSongToQueue", { roomId, video });
      toast.success("Added to queue");
    }
  },

  playSongNow: (video) => {
    const socket = useAuthStore.getState().socket;
    const { roomId } = get();
    if (socket && roomId) {
      socket.emit("playSongNow", { roomId, video });
      set({ currentVideo: video, isPlaying: true, currentTime: 0 });
      toast.success("Playing track now");
    }
  },

  playNext: () => {
    const socket = useAuthStore.getState().socket;
    const { roomId } = get();
    if (socket && roomId) {
      socket.emit("playNextSong", { roomId });
    }
  },

  syncState: (isPlaying, currentTime) => {
    const socket = useAuthStore.getState().socket;
    const { roomId } = get();
    if (socket && roomId) {
      socket.emit("syncMusicState", { roomId, isPlaying, currentTime });
      set({ isPlaying, currentTime });
    }
  },

  inviteUser: (userId, targetRoomId) => {
    const socket = useAuthStore.getState().socket;
    const authUser = useAuthStore.getState().authUser;
    const currentRoomId = targetRoomId || get().roomId;
    if (socket && currentRoomId) {
      socket.emit("inviteToMusicRoom", {
        userToInvite: userId,
        roomId: currentRoomId,
        from: authUser._id,
        name: authUser.username
      });
      toast.success("Invite sent!");
    }
  },

  inviteGroup: (members, targetRoomId) => {
    const socket = useAuthStore.getState().socket;
    const authUser = useAuthStore.getState().authUser;
    const currentRoomId = targetRoomId || get().roomId;
    if (!socket || !currentRoomId || !members) return;

    let count = 0;
    members.forEach((member) => {
      const memberId = typeof member === "object" ? (member._id || member.id) : member;
      if (memberId && memberId.toString() !== authUser._id.toString()) {
        socket.emit("inviteToMusicRoom", {
          userToInvite: memberId.toString(),
          roomId: currentRoomId,
          from: authUser._id,
          name: authUser.username
        });
        count++;
      }
    });
    if (count > 0) {
      toast.success(`Invited ${count} group member${count > 1 ? "s" : ""} to Music Room!`);
    }
  },

  togglePermission: (targetUserId, hasPermission) => {
    const socket = useAuthStore.getState().socket;
    const { roomId } = get();
    if (socket && roomId) {
      socket.emit("toggleMusicRoomPermission", { roomId, targetUserId, hasPermission });
      toast.success(hasPermission ? "Granted Co-Admin permission" : "Revoked Co-Admin permission");
    }
  },

  kickMember: (targetUserId) => {
    const socket = useAuthStore.getState().socket;
    const { roomId } = get();
    if (socket && roomId) {
      socket.emit("kickMusicRoomMember", { roomId, targetUserId });
      toast.success("Member removed from session");
    }
  },

  closeRoom: () => {
    const socket = useAuthStore.getState().socket;
    const { roomId } = get();
    if (socket && roomId) {
      socket.emit("closeMusicRoom", { roomId });
    }
    get().leaveRoom();
  },

  clearInvite: () => set({ inviteData: null }),
  togglePlayer: () => set(state => ({ isPlayerOpen: !state.isPlayerOpen }))
}));
