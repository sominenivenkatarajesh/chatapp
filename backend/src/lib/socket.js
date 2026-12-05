import { Server } from "socket.io";
import http from "http";
import express from "express";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      
      // Allow any vercel.app subdomain that contains 'chatapp' and 'sominenivenkatarajesh'
      const isVercel = origin.includes("chatapp") && origin.includes("vercel.app");
      const isLocal = origin === "http://localhost:5173";
      
      if (isVercel || isLocal) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
  },
});

export function getReceiverSocketId(userId) {
  return userSocketMap[userId];
}

// used to store online users
const userSocketMap = {}; // {userId: socketId}
const callRooms = {}; // { roomId: Set<userId> }
const musicRooms = {}; // { roomId: { host: userId, hostName: string, queue: Array, isPlaying: boolean, currentTime: number, currentVideo: Object|null, coAdmins: Set<userId>, members: Map<userId, { userId, username, profilePic }> } }

const broadcastMusicRooms = () => {
  const roomsData = Object.entries(musicRooms).map(([roomId, room]) => ({
    roomId,
    host: room.host,
    hostName: room.hostName,
    membersCount: room.members ? room.members.size : 0,
    currentVideo: room.currentVideo,
  }));
  io.emit("updateMusicRooms", roomsData);
};

const broadcastMusicRoomState = (roomId, excludeUserId = null) => {
  const room = musicRooms[roomId];
  if (!room) return;
  const memberList = Array.from(room.members.values());
  const coAdminList = Array.from(room.coAdmins || []);

  const statePayload = {
    roomId,
    host: room.host,
    hostName: room.hostName,
    coAdmins: coAdminList,
    members: memberList,
    queue: room.queue,
    isPlaying: room.isPlaying,
    currentTime: room.currentTime,
    currentVideo: room.currentVideo,
  };

  room.members.forEach((memberInfo, memberId) => {
    if (excludeUserId && memberId === excludeUserId) return;
    const sId = getReceiverSocketId(memberId);
    if (sId) {
      io.to(sId).emit("musicRoomState", statePayload);
    }
  });
};

const canControlMusicRoom = (room, uId) => {
  if (!room || !uId) return false;
  return room.host === uId || (room.coAdmins && room.coAdmins.has(uId));
};

io.on("connection", (socket) => {
  console.log("A user connected", socket.id);

  const userId = socket.handshake.query.userId;
  const username = socket.handshake.query.username; // Need to pass username in frontend connection!

  if (userId) userSocketMap[userId] = socket.id;

  io.emit("getOnlineUsers", Object.keys(userSocketMap));
  broadcastMusicRooms(); // Send current rooms to newly connected user

  // --- Typing Events ---
  socket.on("typing", ({ to }) => {
    const receiverSocketId = getReceiverSocketId(to);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("userTyping", { userId });
    }
  });

  socket.on("stopTyping", ({ to }) => {
    const receiverSocketId = getReceiverSocketId(to);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("userStoppedTyping", { userId });
    }
  });

  // --- Music Events ---
  socket.on("createMusicRoom", ({ name, user }, callback) => {
    let roomId;
    do {
      roomId = Math.floor(100000 + Math.random() * 900000).toString();
    } while (musicRooms[roomId]);

    const initialMembers = new Map();
    initialMembers.set(userId, {
      userId,
      username: user?.username || name || username || "Host",
      profilePic: user?.profilePic || ""
    });

    musicRooms[roomId] = {
      host: userId,
      hostName: name || user?.username || username || "Host",
      queue: [],
      isPlaying: false,
      currentTime: 0,
      currentVideo: null,
      coAdmins: new Set(),
      members: initialMembers
    };
    broadcastMusicRooms();
    if (typeof callback === "function") callback({ roomId });
  });

  socket.on("joinMusicRoom", ({ roomId, user }) => {
    const room = musicRooms[roomId];
    if (room) {
      room.members.set(userId, {
        userId,
        username: user?.username || username || "Member",
        profilePic: user?.profilePic || ""
      });
      broadcastMusicRoomState(roomId);
      broadcastMusicRooms();
    }
  });

  socket.on("leaveMusicRoom", ({ roomId }) => {
    const room = musicRooms[roomId];
    if (room) {
      room.members.delete(userId);
      if (room.coAdmins) room.coAdmins.delete(userId);

      // If host leaves, destroy the room
      if (userId === room.host) {
        room.members.forEach((memberInfo, memberId) => {
          const sId = getReceiverSocketId(memberId);
          if (sId) io.to(sId).emit("musicRoomClosed", { message: "The host left and closed the room." });
        });
        delete musicRooms[roomId];
      } else {
        broadcastMusicRoomState(roomId);
      }
      broadcastMusicRooms();
    }
  });

  socket.on("toggleMusicRoomPermission", ({ roomId, targetUserId, hasPermission }) => {
    const room = musicRooms[roomId];
    if (!room) return;
    // Only host can grant/revoke co-admin permissions
    if (userId !== room.host) return;

    if (hasPermission) {
      room.coAdmins.add(targetUserId);
    } else {
      room.coAdmins.delete(targetUserId);
    }

    const targetSocketId = getReceiverSocketId(targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit("musicPermissionUpdated", { hasPermission });
    }

    broadcastMusicRoomState(roomId);
  });

  socket.on("kickMusicRoomMember", ({ roomId, targetUserId }) => {
    const room = musicRooms[roomId];
    if (!room) return;
    if (!canControlMusicRoom(room, userId)) return;
    if (targetUserId === room.host) return;
    // Co-admins cannot kick other co-admins (only host can)
    if (userId !== room.host && room.coAdmins.has(targetUserId)) return;

    room.members.delete(targetUserId);
    if (room.coAdmins) room.coAdmins.delete(targetUserId);

    const targetSocketId = getReceiverSocketId(targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit("kickedFromMusicRoom", {
        message: "You were removed from the music room by an admin."
      });
    }

    broadcastMusicRoomState(roomId);
    broadcastMusicRooms();
  });

  socket.on("closeMusicRoom", ({ roomId }) => {
    const room = musicRooms[roomId];
    if (!room) return;
    if (!canControlMusicRoom(room, userId)) return;

    room.members.forEach((memberInfo, memberId) => {
      const sId = getReceiverSocketId(memberId);
      if (sId) {
        io.to(sId).emit("musicRoomClosed", {
          message: userId === room.host ? "The host closed the music room." : "A co-admin ended the music session."
        });
      }
    });

    delete musicRooms[roomId];
    broadcastMusicRooms();
  });

  socket.on("syncMusicState", ({ roomId, isPlaying, currentTime, currentVideo }) => {
    const room = musicRooms[roomId];
    if (room && canControlMusicRoom(room, userId)) {
      room.isPlaying = isPlaying;
      room.currentTime = currentTime;
      if (currentVideo !== undefined) {
        room.currentVideo = currentVideo;
      }
      broadcastMusicRoomState(roomId, userId);
      broadcastMusicRooms();
    }
  });

  socket.on("addSongToQueue", ({ roomId, video }) => {
    const room = musicRooms[roomId];
    if (room) {
      room.queue.push(video);
      
      if (!room.currentVideo) {
         room.currentVideo = room.queue.shift();
         room.isPlaying = true;
         room.currentTime = 0;
      }

      broadcastMusicRoomState(roomId);
      broadcastMusicRooms();
    }
  });

  socket.on("playSongNow", ({ roomId, video }) => {
    const room = musicRooms[roomId];
    if (room && canControlMusicRoom(room, userId)) {
      room.currentVideo = video;
      room.isPlaying = true;
      room.currentTime = 0;
      broadcastMusicRoomState(roomId);
      broadcastMusicRooms();
    }
  });

  socket.on("playNextSong", ({ roomId }) => {
    const room = musicRooms[roomId];
    if (room && canControlMusicRoom(room, userId)) {
      if (room.queue.length > 0) {
        room.currentVideo = room.queue.shift();
        room.currentTime = 0;
        room.isPlaying = true;
      } else {
        room.currentVideo = null;
        room.currentTime = 0;
        room.isPlaying = false;
      }
      broadcastMusicRoomState(roomId);
      broadcastMusicRooms();
    }
  });

  socket.on("inviteToMusicRoom", ({ userToInvite, roomId, from, name }) => {
     const receiverSocketId = getReceiverSocketId(userToInvite);
     if (receiverSocketId) {
       io.to(receiverSocketId).emit("musicRoomInvite", { roomId, from, name });
     }
  });

  // --- Calling Events ---
  socket.on("callUser", ({ userToCall, signalData, from, name }) => {
    // Initiator starts a call. Room ID is initiator's ID.
    const roomId = from;
    if (!callRooms[roomId]) {
      callRooms[roomId] = new Set([from]);
    }
    
    const receiverSocketId = getReceiverSocketId(userToCall);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("incomingCall", { signal: signalData, from, name, roomId, isGroup: false });
    }
  });

  socket.on("answerCall", (data) => {
    // Initial 1-on-1 answer
    const receiverSocketId = getReceiverSocketId(data.to);
    const roomId = data.to; // The host's ID
    if (callRooms[roomId]) {
      callRooms[roomId].add(userId);
    }
    
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("callAccepted", { signal: data.signal, from: userId });
    }
  });

  // Group Call specific events
  socket.on("inviteToRoom", ({ userToInvite, roomId, from, name }) => {
    const receiverSocketId = getReceiverSocketId(userToInvite);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("incomingCall", { signal: null, from, name, roomId, isGroup: true });
    }
  });

  socket.on("joinRoom", ({ roomId }) => {
    if (callRooms[roomId]) {
      // Notify all existing users in the room to initiate a connection with the newcomer
      Array.from(callRooms[roomId]).forEach(existingUserId => {
        if (existingUserId !== userId) {
          const sId = getReceiverSocketId(existingUserId);
          if (sId) {
            io.to(sId).emit("userJoinedMesh", { newUserId: userId });
          }
        }
      });
      // Add the newcomer to the room
      callRooms[roomId].add(userId);
    }
  });

  socket.on("meshSignal", ({ userToSignal, signalData, from }) => {
    const receiverSocketId = getReceiverSocketId(userToSignal);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("meshSignal", { signal: signalData, from });
    }
  });

  socket.on("endCall", async ({ to, roomId, accepted }) => {
    // Leave room logic
    let hostRoomId = roomId;
    if (!hostRoomId) hostRoomId = to; // Fallback for 1-on-1

    if (callRooms[hostRoomId]) {
      callRooms[hostRoomId].delete(userId);
      if (callRooms[hostRoomId].size <= 1) {
        delete callRooms[hostRoomId]; // Cleanup if empty or only 1 person left
      }
    }

    const receiverSocketId = getReceiverSocketId(to);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("callEnded", { from: userId });
    }

    try {
      if (!userId || !to) return;
      const Message = (await import("../models/message.model.js")).default;
      const text = accepted ? "📞 Video Call Ended" : "Missed Video Call 📞";
      const newMessage = new Message({
        senderId: userId,
        receiverId: to,
        text,
      });
      await newMessage.save();

      io.to(socket.id).emit("newMessage", newMessage);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("newMessage", newMessage);
      }
    } catch (error) {
      console.log("Error saving call log:", error);
    }
  });

  socket.on("disconnect", () => {
    console.log("A user disconnected", socket.id);
    // Remove from any call rooms
    for (const [roomId, members] of Object.entries(callRooms)) {
      if (members.has(userId)) {
        members.delete(userId);
        if (members.size <= 1) {
          delete callRooms[roomId];
        }
        // Notify others that user left
        members.forEach(memberId => {
          const sId = getReceiverSocketId(memberId);
          if (sId) io.to(sId).emit("callEnded", { from: userId });
        });
      }
    }

    // Remove from music rooms
    let musicRoomsChanged = false;
    for (const [roomId, room] of Object.entries(musicRooms)) {
      if (room.members && room.members.has(userId)) {
        room.members.delete(userId);
        if (room.coAdmins) room.coAdmins.delete(userId);
        
        // If host disconnects, destroy the room
        if (userId === room.host) {
          room.members.forEach((memberInfo, memberId) => {
            const sId = getReceiverSocketId(memberId);
            if (sId) io.to(sId).emit("musicRoomClosed", { message: "The host disconnected and closed the room." });
          });
          delete musicRooms[roomId];
        } else {
          broadcastMusicRoomState(roomId);
        }
        musicRoomsChanged = true;
      }
    }
    if (musicRoomsChanged) {
      broadcastMusicRooms();
    }

    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export { io, app, server };
