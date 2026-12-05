import { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import { axiosInstance } from "../lib/axios";
import {
  Search,
  UserPlus,
  Check,
  X,
  Users,
  Compass,
  Activity,
  Clock,
  Bell,
  Trash2,
  RefreshCw,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import { motion as Motion, AnimatePresence } from "framer-motion";
import EmptyState from "../components/EmptyState";
import UserCardSkeleton from "../components/skeletons/UserCardSkeleton";
import Avatar from "../components/Avatar";

const UserCard = ({
  user,
  isFriend,
  incomingReq,
  isOnline,
  onSelectProfile,
  onSendRequest,
  onCancelRequest,
  onHandleRequest,
  onRemoveFriend,
  onMessageFriend,
}) => {
  const isSent = user.requestSent;
  const mutualCount = user.mutualFriendsCount || 0;
  const mutualNames = (user.mutualFriends || []).map((m) => m.username).filter(Boolean);

  return (
    <Motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      onClick={() => onSelectProfile(user)}
      className="bg-[#111116] p-5 rounded-[4px] flex flex-col items-center gap-3.5 hover-lift group relative overflow-hidden cursor-pointer border border-white/10 hover:border-amber-500/40 shadow-lg"
    >
      <div className="absolute top-0 w-full h-16 bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none" />

      <div className="relative mt-1">
        <Avatar user={user} size="xl" isOnline={isOnline} />
      </div>

      <div className="text-center w-full min-w-0">
        <h3 className="font-bold text-base text-white truncate px-2 group-hover:text-amber-300 transition-colors">
          {user.username}
        </h3>
        <p className="text-xs text-zinc-500 truncate mt-0.5 px-2">{user.email}</p>

        {mutualCount > 0 && (
          <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] bg-amber-500/10 border border-amber-500/25 text-[10px] font-semibold text-amber-300 max-w-full">
            <Users size={10} className="shrink-0" />
            <span className="truncate">
              {mutualCount} mutual{mutualCount > 1 ? "s" : ""}
              {mutualNames.length > 0 ? `: ${mutualNames.slice(0, 2).join(", ")}` : ""}
            </span>
          </div>
        )}
      </div>

      <div className="w-full pt-1 mt-auto">
        {isFriend ? (
          <div className="flex gap-2 w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => onMessageFriend(user)}
              className="flex-1 btn-primary py-2.5 !rounded-[3px] text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <MessageSquare size={14} /> Chat
            </button>
            <button
              onClick={() => onRemoveFriend(user._id)}
              className="px-3 py-2.5 rounded-[3px] text-xs font-semibold bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/25 transition-all flex items-center justify-center"
              title="Remove Friend"
            >
              <X size={14} />
            </button>
          </div>
        ) : incomingReq ? (
          <div className="flex gap-2 w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => onHandleRequest(incomingReq._id, "rejected")}
              className="flex-1 py-2.5 rounded-[3px] text-xs font-semibold bg-white/5 hover:bg-red-500 text-zinc-300 hover:text-white border border-white/10 transition-all flex items-center justify-center gap-1"
            >
              <X size={14} /> Decline
            </button>
            <button
              onClick={() => onHandleRequest(incomingReq._id, "accepted")}
              className="flex-1 btn-primary py-2.5 !rounded-[3px] text-xs font-bold flex items-center justify-center gap-1"
            >
              <Check size={14} /> Accept
            </button>
          </div>
        ) : isSent ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCancelRequest(user._id);
            }}
            className="w-full py-2.5 rounded-[3px] text-xs font-semibold bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/25 transition-all flex items-center justify-center gap-1.5"
          >
            <X size={14} /> Cancel Request
          </button>
        ) : (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSendRequest(user._id);
            }}
            className="w-full py-2.5 rounded-[3px] text-xs font-semibold bg-white/[0.04] hover:bg-amber-500 text-zinc-300 hover:text-black border border-white/12 hover:border-amber-500 transition-all flex items-center justify-center gap-1.5 shadow-sm hover:shadow-[0_0_15px_rgba(245,158,11,0.3)]"
          >
            <UserPlus size={15} /> Add Friend
          </button>
        )}
      </div>
    </Motion.div>
  );
};

const UserProfileModal = ({
  user,
  isFriend,
  incomingReq,
  isOnline,
  onClose,
  onSendRequest,
  onCancelRequest,
  onHandleRequest,
  onRemoveFriend,
  onMessageFriend,
}) => {
  if (!user) return null;
  const mutualList = user.mutualFriends || [];

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in"
      onClick={onClose}
    >
      <Motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-zinc-950 border border-white/15 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.85)] rounded-[4px] p-7 max-w-sm w-full relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-500 to-amber-600" />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-[3px] hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
        >
          <X size={18} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="mb-4">
            <Avatar user={user} size="2xl" isOnline={isOnline} />
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">{user.username}</h2>
          <p className="text-xs text-amber-300/80 mt-2 font-medium bg-amber-500/10 border border-amber-500/20 px-3.5 py-1 rounded-[3px] font-mono">
            {user.friends?.length || 0} Friends
          </p>
          {user.bio ? (
            <p className="mt-4 text-zinc-300 text-sm leading-relaxed max-w-[260px]">
              &ldquo;{user.bio}&rdquo;
            </p>
          ) : (
            <p className="mt-4 text-zinc-600 text-xs italic">No bio available</p>
          )}

          {/* Mutual Friends List inside Modal */}
          {mutualList.length > 0 && (
            <div className="w-full mt-5 p-3 rounded-[4px] bg-[#111116] border border-white/10 text-left space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Users size={12} /> Mutual Friends ({user.mutualFriendsCount || mutualList.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {mutualList.map((mf) => (
                  <span
                    key={mf._id}
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-[3px] bg-white/5 border border-white/10 text-xs text-zinc-200"
                  >
                    <Avatar user={mf} size="xs" />
                    <span>{mf.username}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="w-full mt-6">
            {isFriend ? (
              <div className="flex gap-2.5 w-full">
                <button
                  onClick={() => {
                    onMessageFriend(user);
                    onClose();
                  }}
                  className="flex-1 btn-primary py-3 !rounded-[3px] text-sm font-bold flex items-center justify-center gap-1.5"
                >
                  <MessageSquare size={16} /> Message
                </button>
                <button
                  onClick={async () => {
                    await onRemoveFriend(user._id);
                    onClose();
                  }}
                  className="px-4 py-3 rounded-[3px] bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white text-sm font-semibold transition-colors border border-red-500/25"
                >
                  Remove
                </button>
              </div>
            ) : incomingReq ? (
              <div className="flex gap-2.5 w-full">
                <button
                  onClick={() => {
                    onHandleRequest(incomingReq._id, "rejected");
                    onClose();
                  }}
                  className="flex-1 py-3 rounded-[3px] bg-white/5 hover:bg-red-500 text-zinc-300 hover:text-white text-sm font-semibold border border-white/15 transition-colors flex items-center justify-center gap-1.5"
                >
                  <X size={16} /> Decline
                </button>
                <button
                  onClick={() => {
                    onHandleRequest(incomingReq._id, "accepted");
                    onClose();
                  }}
                  className="flex-1 btn-primary py-3 !rounded-[3px] text-sm font-bold flex items-center justify-center gap-1.5"
                >
                  <Check size={16} /> Accept
                </button>
              </div>
            ) : user.requestSent ? (
              <button
                onClick={() => {
                  onCancelRequest(user._id);
                  onClose();
                }}
                className="w-full py-3 rounded-[3px] bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white justify-center text-sm font-semibold transition-colors border border-red-500/25"
              >
                Cancel Request
              </button>
            ) : (
              <button
                onClick={() => {
                  onSendRequest(user._id);
                }}
                className="w-full btn-primary py-3 !rounded-[3px] text-sm font-bold justify-center transition-all shadow-lg flex items-center gap-2"
              >
                <UserPlus size={16} /> Add Friend
              </button>
            )}
          </div>
        </div>
      </Motion.div>
    </div>,
    document.body
  );
};

const DashboardPage = () => {
  const navigate = useNavigate();
  const { setSelectedUser } = useChatStore();
  const {
    authUser,
    checkAuth,
    onlineUsers,
    markSocialNotificationsRead,
    clearSocialNotifications,
  } = useAuthStore();

  const incomingRequests = authUser?.friendRequests || [];
  const socialAlerts = authUser?.socialNotifications || [];
  const unseenRequestsCount = incomingRequests.filter((r) => !r.seen).length;
  const unreadAlertsCount = socialAlerts.filter((n) => !n.read).length;
  const unreadSocialCount = unseenRequestsCount + unreadAlertsCount;

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [allSocialUsers, setAllSocialUsers] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDiscoverLoading, setIsDiscoverLoading] = useState(true);
  const [isRefreshingMutuals, setIsRefreshingMutuals] = useState(false);
  const [activeTab, setActiveTab] = useState(() =>
    unreadSocialCount > 0 ? "requests" : "discover"
  );
  const [selectedProfile, setSelectedProfile] = useState(null);

  const refreshSocialUsers = useCallback(async () => {
    try {
      const res = await axiosInstance.get(`/users/search?query=`);
      setAllSocialUsers(res.data || []);
    } catch {
      console.error("Failed to fetch social users");
    } finally {
      setIsDiscoverLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authUser) return;
    let active = true;
    axiosInstance
      .get(`/users/search?query=`)
      .then((res) => {
        if (active) setAllSocialUsers(res.data || []);
      })
      .catch(() => {
        console.error("Failed to fetch social users");
      })
      .finally(() => {
        if (active) setIsDiscoverLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authUser]);

  // Once the user opens/views the Requests & Notifications tab, mark notifications read so the badge disappears
  useEffect(() => {
    if (activeTab === "requests" && unreadSocialCount > 0) {
      markSocialNotificationsRead();
    }
  }, [activeTab, unreadSocialCount, markSocialNotificationsRead]);

  const connectedFriends = allSocialUsers.filter(
    (u) => u.isFriend || authUser?.friends?.includes(u._id)
  );
  const nonFriends = allSocialUsers.filter(
    (u) => !u.isFriend && !authUser?.friends?.includes(u._id) && u._id !== authUser?._id
  );
  const mutualSuggestions = [...nonFriends]
    .filter((u) => (u.mutualFriendsCount || 0) > 0)
    .sort((a, b) => (b.mutualFriendsCount || 0) - (a.mutualFriendsCount || 0));
  const otherDiscoverUsers = nonFriends.filter((u) => !(u.mutualFriendsCount > 0));

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    try {
      const res = await axiosInstance.get(`/users/search?query=${encodeURIComponent(searchQuery)}`);
      setSearchResults(res.data.filter((u) => u._id !== authUser?._id));
    } catch {
      toast.error("Search failed");
    } finally {
      setIsSearching(false);
    }
  };

  const sendRequest = async (userId) => {
    try {
      await axiosInstance.post(`/users/request/${userId}`);
      toast.success("Friend request sent!");

      const updateFn = (prev) =>
        prev.map((u) => (u._id === userId ? { ...u, requestSent: true } : u));
      setSearchResults(updateFn);
      setAllSocialUsers(updateFn);
      if (selectedProfile && selectedProfile._id === userId) {
        setSelectedProfile((prev) => ({ ...prev, requestSent: true }));
      }

      // Refresh connected friends & mutual friend suggestions to connect
      setIsRefreshingMutuals(true);
      await Promise.all([checkAuth(), refreshSocialUsers()]);
      setIsRefreshingMutuals(false);
    } catch (error) {
      setIsRefreshingMutuals(false);
      toast.error(error.response?.data?.message || "Failed to send request");
    }
  };

  const cancelRequest = async (userId) => {
    try {
      await axiosInstance.delete(`/users/request/cancel/${userId}`);
      toast.success("Friend request cancelled");

      const updateFn = (prev) =>
        prev.map((u) => (u._id === userId ? { ...u, requestSent: false } : u));
      setSearchResults(updateFn);
      setAllSocialUsers(updateFn);
      if (selectedProfile && selectedProfile._id === userId) {
        setSelectedProfile((prev) => ({ ...prev, requestSent: false }));
      }
      refreshSocialUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to cancel request");
    }
  };

  const handleRequest = async (requestId, action) => {
    try {
      await axiosInstance.post("/users/request-handle", { requestId, action });
      toast.success(action === "accepted" ? "Friend request accepted!" : "Friend request declined");
      setIsRefreshingMutuals(true);
      await Promise.all([checkAuth(), refreshSocialUsers()]);
      setIsRefreshingMutuals(false);
    } catch (error) {
      setIsRefreshingMutuals(false);
      toast.error(error.response?.data?.message || "Failed to process request");
    }
  };

  const removeFriend = async (userId) => {
    try {
      await axiosInstance.delete(`/users/remove/${userId}`);
      toast.success("Friend removed");
      setIsRefreshingMutuals(true);
      await Promise.all([checkAuth(), refreshSocialUsers()]);
      setIsRefreshingMutuals(false);
    } catch {
      setIsRefreshingMutuals(false);
      toast.error("Failed to remove friend");
    }
  };

  const handleMessageFriend = (friendUser) => {
    setSelectedUser(friendUser);
    navigate("/");
  };

  const handleRefreshMutuals = async () => {
    setIsRefreshingMutuals(true);
    try {
      await Promise.all([checkAuth(), refreshSocialUsers()]);
      toast.success("Refreshed connected & mutual friends");
    } finally {
      setIsRefreshingMutuals(false);
    }
  };

  const findIncomingRequest = (userId) =>
    incomingRequests.find((r) => (r.from?._id || r.from) === userId);

  return (
    <div className="h-full bg-bg overflow-y-auto custom-scrollbar">
      <div className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Masthead Header Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-500/90 block mb-1">
              Community Hub
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              Social Hub
            </h1>
            <p className="text-zinc-400 mt-1.5 text-sm font-normal flex items-center gap-2">
              <Activity size={15} className="text-amber-400" />
              {connectedFriends.length} connected • {nonFriends.length} people to discover
            </p>
          </div>

          <div className="flex flex-wrap bg-[#111116] rounded-[4px] p-1 border border-white/10 w-full lg:w-auto gap-1">
            <button
              onClick={() => setActiveTab("discover")}
              className={`flex-1 sm:flex-none px-5 py-2.5 rounded-[3px] font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
                activeTab === "discover"
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  : "text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <Compass size={16} /> Discover
            </button>
            <button
              onClick={() => {
                setActiveTab("friends");
                refreshSocialUsers();
              }}
              className={`flex-1 sm:flex-none px-5 py-2.5 rounded-[3px] font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
                activeTab === "friends"
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  : "text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <UserPlus size={16} />
              <span>Friends</span>
              <span className="min-w-[20px] h-5 px-1.5 rounded-[3px] bg-white/10 text-zinc-200 text-[11px] font-bold flex items-center justify-center tabular-nums">
                {connectedFriends.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("requests")}
              className={`flex-1 sm:flex-none px-5 py-2.5 rounded-[3px] font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
                activeTab === "requests"
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  : "text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <Users size={16} />
              <span>Requests</span>
              {unreadSocialCount > 0 ? (
                <span className="min-w-[20px] h-5 px-1.5 rounded-[3px] bg-amber-500 text-[#09090B] text-[11px] font-extrabold flex items-center justify-center shadow-[0_0_10px_rgba(245,158,11,0.6)] tabular-nums">
                  {unreadSocialCount}
                </span>
              ) : incomingRequests.length > 0 ? (
                <span className="min-w-[20px] h-5 px-1.5 rounded-[3px] bg-white/10 text-zinc-300 text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {incomingRequests.length}
                </span>
              ) : null}
            </button>
          </div>
        </div>

        {/* Global Search Bar + Refresh Mutuals */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="bg-[#111116] p-2 pl-5 rounded-[4px] flex items-center border border-white/12 focus-within:border-amber-500/60 focus-within:shadow-[0_0_20px_rgba(245,158,11,0.12)] transition-all flex-1 max-w-2xl">
            <Search className="text-zinc-500 shrink-0" size={18} />
            <form onSubmit={handleSearch} className="flex-1 flex gap-2 ml-3">
              <input
                type="text"
                className="w-full bg-transparent border-none outline-none text-white placeholder-zinc-500 py-2.5 text-base"
                placeholder="Search users by username or email..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value === "") setSearchResults([]);
                }}
              />
              <button
                type="submit"
                className="btn-primary !rounded-[3px] px-6 text-sm font-bold"
                disabled={isSearching}
              >
                {isSearching ? <span className="animate-pulse">...</span> : "Search"}
              </button>
            </form>
          </div>

          <button
            type="button"
            onClick={handleRefreshMutuals}
            disabled={isRefreshingMutuals}
            className="px-4 py-3 rounded-[4px] bg-[#111116] border border-white/12 hover:border-amber-500/40 text-xs font-semibold text-zinc-300 hover:text-amber-300 flex items-center justify-center gap-2 transition-colors shrink-0"
          >
            <RefreshCw size={14} className={isRefreshingMutuals ? "animate-spin text-amber-400" : ""} />
            <span>Refresh Mutuals</span>
          </button>
        </div>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          <Motion.div
            key={searchQuery ? "search" : activeTab}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
            className="w-full"
          >
            {searchQuery ? (
              <div className="space-y-6">
                <h2 className="text-lg font-bold flex items-center gap-2 text-white">
                  <Search size={18} className="text-amber-400" />
                  Search Results ({searchResults.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {isSearching
                    ? Array(5)
                        .fill(0)
                        .map((_, i) => <UserCardSkeleton key={i} />)
                    : searchResults.map((user) => (
                        <UserCard
                          key={user._id}
                          user={user}
                          isFriend={user.isFriend || authUser?.friends?.includes(user._id)}
                          incomingReq={findIncomingRequest(user._id)}
                          isOnline={onlineUsers?.includes(user._id)}
                          onSelectProfile={setSelectedProfile}
                          onSendRequest={sendRequest}
                          onCancelRequest={cancelRequest}
                          onHandleRequest={handleRequest}
                          onRemoveFriend={removeFriend}
                          onMessageFriend={handleMessageFriend}
                        />
                      ))}
                </div>
                {searchResults.length === 0 && !isSearching && (
                  <EmptyState
                    variant="search"
                    title="No users found"
                    message={`No accounts matched your search for "${searchQuery}".`}
                  />
                )}
              </div>
            ) : activeTab === "discover" ? (
              <div className="space-y-10">
                {/* Mutual Friends to Connect Section */}
                {mutualSuggestions.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-bold flex items-center gap-2 text-white">
                        <Sparkles size={18} className="text-amber-400" />
                        Mutual Friends to Connect ({mutualSuggestions.length})
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab("friends")}
                        className="text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
                      >
                        View Connected Friends ({connectedFriends.length}) →
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                      {mutualSuggestions.map((user) => (
                        <UserCard
                          key={user._id}
                          user={user}
                          isFriend={false}
                          incomingReq={findIncomingRequest(user._id)}
                          isOnline={onlineUsers?.includes(user._id)}
                          onSelectProfile={setSelectedProfile}
                          onSendRequest={sendRequest}
                          onCancelRequest={cancelRequest}
                          onHandleRequest={handleRequest}
                          onRemoveFriend={removeFriend}
                          onMessageFriend={handleMessageFriend}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* People You Might Know */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold flex items-center gap-2 text-white">
                      <Compass size={18} className="text-amber-400" />
                      People You Might Know
                    </h2>
                    {mutualSuggestions.length === 0 && connectedFriends.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveTab("friends")}
                        className="text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
                      >
                        Connected Friends ({connectedFriends.length}) →
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {isDiscoverLoading ? (
                      Array(5)
                        .fill(0)
                        .map((_, i) => <UserCardSkeleton key={i} />)
                    ) : otherDiscoverUsers.length > 0 ? (
                      otherDiscoverUsers.map((user) => (
                        <UserCard
                          key={user._id}
                          user={user}
                          isFriend={false}
                          incomingReq={findIncomingRequest(user._id)}
                          isOnline={onlineUsers?.includes(user._id)}
                          onSelectProfile={setSelectedProfile}
                          onSendRequest={sendRequest}
                          onCancelRequest={cancelRequest}
                          onHandleRequest={handleRequest}
                          onRemoveFriend={removeFriend}
                          onMessageFriend={handleMessageFriend}
                        />
                      ))
                    ) : mutualSuggestions.length === 0 ? (
                      <div className="col-span-full">
                        <EmptyState
                          variant="users"
                          title="You've connected with everyone!"
                          message="There are no more new discover profiles right now. Check back as new users join."
                        />
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : activeTab === "friends" ? (
              <div className="space-y-10">
                {/* Connected Friends Section */}
                <div className="space-y-4">
                  <h2 className="text-lg font-bold flex items-center gap-2 text-white">
                    <Users size={18} className="text-amber-400" />
                    Friends You Connected With ({connectedFriends.length})
                  </h2>

                  {connectedFriends.length === 0 ? (
                    <EmptyState
                      variant="users"
                      title="No connected friends yet"
                      message="Add friends from Discover or accept incoming requests to start chatting and sharing music."
                      actionText="Discover People"
                      onAction={() => setActiveTab("discover")}
                    />
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                      {connectedFriends.map((user) => (
                        <UserCard
                          key={user._id}
                          user={user}
                          isFriend
                          incomingReq={null}
                          isOnline={onlineUsers?.includes(user._id)}
                          onSelectProfile={setSelectedProfile}
                          onSendRequest={sendRequest}
                          onCancelRequest={cancelRequest}
                          onHandleRequest={handleRequest}
                          onRemoveFriend={removeFriend}
                          onMessageFriend={handleMessageFriend}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Mutual Friends to Connect */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold flex items-center gap-2 text-white">
                      <Sparkles size={18} className="text-amber-400" />
                      Mutual Friends to Connect ({mutualSuggestions.length})
                    </h2>
                    <button
                      type="button"
                      onClick={handleRefreshMutuals}
                      className="px-3 py-1.5 rounded-[3px] bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-300 flex items-center gap-1.5"
                    >
                      <RefreshCw size={12} className={isRefreshingMutuals ? "animate-spin" : ""} />
                      Refresh
                    </button>
                  </div>

                  {mutualSuggestions.length === 0 ? (
                    <div className="bg-[#111116] border border-white/10 rounded-[4px] p-6 text-center text-sm text-zinc-400">
                      No new mutual friend suggestions right now — invite or connect with more people on Discover!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                      {mutualSuggestions.map((user) => (
                        <UserCard
                          key={user._id}
                          user={user}
                          isFriend={false}
                          incomingReq={findIncomingRequest(user._id)}
                          isOnline={onlineUsers?.includes(user._id)}
                          onSelectProfile={setSelectedProfile}
                          onSendRequest={sendRequest}
                          onCancelRequest={cancelRequest}
                          onHandleRequest={handleRequest}
                          onRemoveFriend={removeFriend}
                          onMessageFriend={handleMessageFriend}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : activeTab === "requests" ? (
              <div className="space-y-8">
                {/* Pending Incoming Friend Requests */}
                <div className="space-y-4">
                  <h2 className="text-lg font-bold flex items-center gap-2 text-white">
                    <Clock size={18} className="text-amber-400" />
                    Pending Friend Requests ({incomingRequests.length})
                  </h2>

                  {incomingRequests.length === 0 ? (
                    <div className="pt-2">
                      <EmptyState
                        variant="users"
                        title="You're all caught up!"
                        message="Zero pending requests — you're completely up to speed. Ready to expand your circle?"
                        actionText="Discover People"
                        onAction={() => setActiveTab("discover")}
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {incomingRequests.map((request) => (
                        <Motion.div
                          key={request._id}
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="bg-[#111116] p-5 rounded-[4px] flex flex-col items-center gap-4 shadow-xl border border-amber-500/25"
                        >
                          <Avatar user={request.from} size="xl" />
                          <div className="text-center w-full">
                            <h3 className="font-bold text-base text-white truncate px-2">
                              {request.from?.username || "User"}
                            </h3>
                            <p className="text-xs text-amber-400 font-medium mt-0.5">
                              Wants to connect
                            </p>
                          </div>
                          <div className="flex gap-2.5 w-full mt-2">
                            <button
                              onClick={() => handleRequest(request._id, "rejected")}
                              className="flex-1 py-2.5 rounded-[3px] bg-white/5 hover:bg-red-500 hover:text-white text-zinc-300 justify-center text-xs font-semibold transition-colors border border-white/10 flex items-center gap-1.5"
                            >
                              <X size={16} /> Decline
                            </button>
                            <button
                              onClick={() => handleRequest(request._id, "accepted")}
                              className="flex-1 btn-primary py-2.5 !rounded-[3px] text-xs font-bold justify-center transition-all flex items-center gap-1.5"
                            >
                              <Check size={16} /> Accept
                            </button>
                          </div>
                        </Motion.div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Accepted / Declined Activity Notifications */}
                {socialAlerts.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-bold flex items-center gap-2 text-white">
                        <Bell size={18} className="text-amber-400" />
                        Request Updates ({socialAlerts.length})
                      </h2>
                      <button
                        onClick={clearSocialNotifications}
                        className="px-3 py-1.5 rounded-[3px] bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-400 hover:text-white transition-colors flex items-center gap-1.5"
                      >
                        <Trash2 size={13} /> Clear
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {socialAlerts.map((alert) => {
                        const isAccepted = alert.type === "request_accepted";
                        return (
                          <div
                            key={alert._id}
                            className={`flex items-center justify-between gap-3 p-3.5 rounded-[4px] border bg-[#111116] ${
                              isAccepted ? "border-emerald-500/30" : "border-red-500/25"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <Avatar user={alert.from} size="sm" />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-white truncate">
                                  {alert.message}
                                </p>
                                <span
                                  className={`text-[11px] font-semibold ${
                                    isAccepted ? "text-emerald-400" : "text-red-400"
                                  }`}
                                >
                                  {isAccepted ? "Accepted" : "Declined"}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </Motion.div>
        </AnimatePresence>

        <AnimatePresence>
          {selectedProfile && (
            <UserProfileModal
              user={selectedProfile}
              isFriend={selectedProfile.isFriend || authUser?.friends?.includes(selectedProfile._id)}
              incomingReq={findIncomingRequest(selectedProfile._id)}
              isOnline={onlineUsers?.includes(selectedProfile._id)}
              onClose={() => setSelectedProfile(null)}
              onSendRequest={sendRequest}
              onCancelRequest={cancelRequest}
              onHandleRequest={handleRequest}
              onRemoveFriend={removeFriend}
              onMessageFriend={handleMessageFriend}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default DashboardPage;
