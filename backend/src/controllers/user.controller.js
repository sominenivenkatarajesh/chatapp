import User from "../models/user.model.js";
import cloudinary from "../lib/cloudinary.js";

export const searchUsers = async (req, res) => {
  try {
    const query = req.query.query || "";
    const myId = req.user._id;

    const me = await User.findById(myId).select("friends");
    const myFriendIds = (me?.friends || []).map((id) => id.toString());
    const myFriendSet = new Set(myFriendIds);

    const [users, myFriendsDocs] = await Promise.all([
      User.find({
        $and: [
          { _id: { $ne: myId } },
          {
            $or: [
              { username: { $regex: query, $options: "i" } },
              { email: { $regex: query, $options: "i" } },
            ],
          },
        ],
      }).select("-password"),
      myFriendIds.length > 0
        ? User.find({ _id: { $in: myFriendIds } }).select("_id username profilePic")
        : Promise.resolve([]),
    ]);

    const friendInfoMap = new Map(
      myFriendsDocs.map((f) => [
        f._id.toString(),
        { _id: f._id, username: f.username, profilePic: f.profilePic },
      ])
    );

    const usersWithStatus = users.map((user) => {
      const userObj = user.toObject();
      const uid = user._id.toString();
      userObj.isFriend = myFriendSet.has(uid);
      userObj.requestSent = (user.friendRequests || []).some(
        (req) => req.from?.toString() === myId.toString()
      );

      const mutuals = [];
      (user.friends || []).forEach((fid) => {
        const fidStr = fid.toString();
        if (fidStr !== uid && fidStr !== myId.toString() && myFriendSet.has(fidStr)) {
          const info = friendInfoMap.get(fidStr);
          if (info) mutuals.push(info);
        }
      });

      userObj.mutualFriendsCount = mutuals.length;
      userObj.mutualFriends = mutuals.slice(0, 5);
      return userObj;
    });

    res.status(200).json(usersWithStatus);
  } catch (error) {
    console.error("Error in searchUsers:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const sendFriendRequest = async (req, res) => {
  try {
    const { userId } = req.params;
    const myId = req.user._id;

    if (userId.toString() === myId.toString()) {
      return res.status(400).json({ message: "You cannot send a friend request to yourself" });
    }

    const targetUser = await User.findById(userId);
    if (!targetUser) return res.status(404).json({ message: "User not found" });

    if ((targetUser.friends || []).some((id) => id.toString() === myId.toString())) {
      return res.status(400).json({ message: "You are already friends" });
    }

    if (!targetUser.friendRequests) targetUser.friendRequests = [];
    const alreadySent = targetUser.friendRequests.some(
      (req) => req.from?.toString() === myId.toString()
    );
    if (alreadySent) return res.status(400).json({ message: "Request already sent" });

    targetUser.friendRequests.push({ from: myId, status: "pending", seen: false });
    await targetUser.save();

    // Notify target user via socket
    const { getReceiverSocketId, io } = await import("../lib/socket.js");
    const receiverSocketId = getReceiverSocketId(userId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newFriendRequest", { 
        from: { _id: req.user._id, username: req.user.username, profilePic: req.user.profilePic } 
      });
    }

    res.status(200).json({ message: "Friend request sent" });
  } catch (error) {
    console.error("Error in sendFriendRequest:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const cancelFriendRequest = async (req, res) => {
  try {
    const { userId } = req.params;
    const myId = req.user._id;

    await User.findByIdAndUpdate(userId, { 
      $pull: { friendRequests: { from: myId } } 
    });

    const { getReceiverSocketId, io } = await import("../lib/socket.js");
    const receiverSocketId = getReceiverSocketId(userId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("friendRequestCancelled", {
        fromId: myId,
      });
    }

    res.status(200).json({ message: "Friend request cancelled" });
  } catch (error) {
    console.error("Error in cancelFriendRequest:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const handleFriendRequest = async (req, res) => {
  try {
    const { requestId, action } = req.body; // action: 'accepted' or 'rejected'
    const myId = req.user._id;

    const me = await User.findById(myId);
    if (!me.friendRequests) me.friendRequests = [];
    const requestIndex = me.friendRequests.findIndex(
      (r) => r._id?.toString() === requestId || r.from?.toString() === requestId
    );

    if (requestIndex === -1) return res.status(404).json({ message: "Request not found" });

    const request = me.friendRequests[requestIndex];
    const sender = await User.findById(request.from);

    if (action === "accepted") {
      if (!me.friends.some((id) => id.toString() === request.from.toString())) {
        me.friends.push(request.from);
      }

      if (sender && !sender.friends.some((id) => id.toString() === myId.toString())) {
        sender.friends.push(myId);
      }
    }

    // Persist accepted/rejected notification on sender so count increments even if offline
    if (sender && (action === "accepted" || action === "rejected")) {
      if (!sender.socialNotifications) sender.socialNotifications = [];
      sender.socialNotifications.unshift({
        type: action === "accepted" ? "request_accepted" : "request_rejected",
        from: myId,
        message:
          action === "accepted"
            ? `${me.username} accepted your friend request`
            : `${me.username} declined your friend request`,
        read: false,
      });
      if (sender.socialNotifications.length > 50) {
        sender.socialNotifications = sender.socialNotifications.slice(0, 50);
      }
      await sender.save();
    }

    // Remove the request
    me.friendRequests.splice(requestIndex, 1);
    await me.save();

    // Notify sender via socket
    const { getReceiverSocketId, io } = await import("../lib/socket.js");
    const senderSocketId = getReceiverSocketId(request.from);
    if (senderSocketId) {
      if (action === "accepted") {
        io.to(senderSocketId).emit("friendRequestAccepted", { 
          friendId: myId,
          username: me.username 
        });
      } else if (action === "rejected") {
        io.to(senderSocketId).emit("friendRequestRejected", { 
          friendId: myId,
          username: me.username 
        });
      }
    }

    res.status(200).json({ message: `Friend request ${action}` });
  } catch (error) {
    console.error("Error in handleFriendRequest:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const markSocialNotificationsRead = async (req, res) => {
  try {
    const myId = req.user._id;
    const me = await User.findById(myId);
    if (!me) return res.status(404).json({ message: "User not found" });

    let dirty = false;
    (me.friendRequests || []).forEach((r) => {
      if (!r.seen) {
        r.seen = true;
        dirty = true;
      }
    });
    (me.socialNotifications || []).forEach((n) => {
      if (!n.read) {
        n.read = true;
        dirty = true;
      }
    });

    if (dirty) {
      await me.save();
    }

    const populated = await User.findById(myId)
      .select("friendRequests socialNotifications")
      .populate("friendRequests.from", "username email profilePic")
      .populate("socialNotifications.from", "username email profilePic");

    res.status(200).json({
      friendRequests: populated?.friendRequests || [],
      socialNotifications: populated?.socialNotifications || [],
    });
  } catch (error) {
    console.error("Error in markSocialNotificationsRead:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const clearSocialNotifications = async (req, res) => {
  try {
    const myId = req.user._id;
    await User.findByIdAndUpdate(myId, { $set: { socialNotifications: [] } });
    res.status(200).json({ message: "Social notifications cleared" });
  } catch (error) {
    console.error("Error in clearSocialNotifications:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const removeFriend = async (req, res) => {
  try {
    const { userId } = req.params;
    const myId = req.user._id;

    await User.findByIdAndUpdate(myId, { $pull: { friends: userId } });
    await User.findByIdAndUpdate(userId, { $pull: { friends: myId } });

    res.status(200).json({ message: "Friend removed successfully" });
  } catch (error) {
    console.error("Error in removeFriend:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getMutualFriends = async (req, res) => {
  try {
    const { userId } = req.params;
    const myId = req.user._id;

    const me = await User.findById(myId);
    const targetUser = await User.findById(userId);

    if (!targetUser) return res.status(404).json({ message: "User not found" });

    // Ensure we are working with stringified ObjectIds for comparison
    const myFriendIds = me.friends.map(id => id.toString());
    const targetFriendIds = targetUser.friends.map(id => id.toString());

    const mutualFriendIds = myFriendIds.filter(id => targetFriendIds.includes(id));

    const mutualFriends = await User.find({ _id: { $in: mutualFriendIds } }).select("-password");

    res.status(200).json(mutualFriends);
  } catch (error) {
    console.error("Error in getMutualFriends:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateChatSettings = async (req, res) => {
  try {
    const { friendId } = req.params;
    const {
      themeColor,
      backgroundImage,
      bgOpacity,
      bgBlur,
      bgScale,
      bgPosX,
      bgPosY,
      bgGrayscale,
    } = req.body;
    const myId = req.user._id;

    const me = await User.findById(myId);
    
    if (!me.chatSettings) {
      me.chatSettings = new Map();
    }

    // Get current settings or default empty object
    let currentSettings = me.chatSettings.get(friendId) || {};
    
    // If we're updating from a Mongoose document structure, we need to convert to plain object
    if (currentSettings.$isMongooseMap || typeof currentSettings.toObject === 'function') {
      currentSettings = currentSettings.toObject();
    } else {
      currentSettings = { ...currentSettings };
    }
    
    if (themeColor !== undefined) {
      currentSettings.themeColor = themeColor;
    }

    if (backgroundImage !== undefined) {
      if (backgroundImage.startsWith("data:image")) {
        const uploadResponse = await cloudinary.uploader.upload(backgroundImage);
        currentSettings.backgroundImage = uploadResponse.secure_url;
        if (currentSettings.bgOpacity === undefined) currentSettings.bgOpacity = 0.28;
      } else {
        currentSettings.backgroundImage = backgroundImage;
      }
    }

    if (bgOpacity !== undefined && Number.isFinite(Number(bgOpacity))) {
      currentSettings.bgOpacity = Math.min(1, Math.max(0.05, Number(bgOpacity)));
    }
    if (bgBlur !== undefined && Number.isFinite(Number(bgBlur))) {
      currentSettings.bgBlur = Math.min(24, Math.max(0, Number(bgBlur)));
    }
    if (bgScale !== undefined && Number.isFinite(Number(bgScale))) {
      currentSettings.bgScale = Math.min(220, Math.max(80, Number(bgScale)));
    }
    if (bgPosX !== undefined && Number.isFinite(Number(bgPosX))) {
      currentSettings.bgPosX = Math.min(100, Math.max(0, Number(bgPosX)));
    }
    if (bgPosY !== undefined && Number.isFinite(Number(bgPosY))) {
      currentSettings.bgPosY = Math.min(100, Math.max(0, Number(bgPosY)));
    }
    if (bgGrayscale !== undefined) {
      currentSettings.bgGrayscale = Boolean(bgGrayscale);
    }

    me.chatSettings.set(friendId, currentSettings);
    await me.save();

    res.status(200).json(me.chatSettings.get(friendId));
  } catch (error) {
    console.error("Error in updateChatSettings:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
