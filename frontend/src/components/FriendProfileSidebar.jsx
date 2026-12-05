import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import {
  X,
  UserMinus,
  Image as ImageIcon,
  Palette,
  Users,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import Avatar from "./Avatar";

const FriendProfileSidebar = ({ isOpen, onClose }) => {
  const {
    selectedUser,
    setSelectedUser,
    mutualFriends,
    getMutualFriends,
    isMutualFriendsLoading,
  } = useChatStore();
  const { authUser, onlineUsers, checkAuth, updateChatSettings, previewChatSettings } =
    useAuthStore();
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (isOpen && selectedUser?._id) {
      getMutualFriends(selectedUser._id);
    }
  }, [isOpen, selectedUser?._id, getMutualFriends]);

  if (!isOpen || !selectedUser) return null;

  const settings = authUser?.chatSettings?.[selectedUser._id] || {};
  const selectedColor = settings.themeColor || "";
  const bgImage = settings.backgroundImage || "";
  const bgOpacity = settings.bgOpacity ?? 0.28;
  const bgBlur = settings.bgBlur ?? 0;
  const bgScale = settings.bgScale ?? 100;
  const bgPosX = settings.bgPosX ?? 50;
  const bgPosY = settings.bgPosY ?? 50;
  const bgGrayscale = settings.bgGrayscale ?? false;

  const handleColorChange = (color) => {
    previewChatSettings(selectedUser._id, { themeColor: color });
    updateChatSettings(selectedUser._id, { themeColor: color });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      setIsUploading(true);
      await updateChatSettings(selectedUser._id, {
        backgroundImage: reader.result,
        bgOpacity: settings.bgOpacity ?? 0.28,
      });
      setIsUploading(false);
    };
  };

  const clearBackgroundImage = () => {
    updateChatSettings(selectedUser._id, { backgroundImage: "" });
  };

  const handleBgAdjust = (partial) => {
    previewChatSettings(selectedUser._id, partial);
  };

  const commitBgAdjust = (partial) => {
    updateChatSettings(selectedUser._id, partial, { silent: true });
  };

  const resetBgAdjustments = () => {
    const defaults = {
      bgOpacity: 0.28,
      bgBlur: 0,
      bgScale: 100,
      bgPosX: 50,
      bgPosY: 50,
      bgGrayscale: false,
    };
    previewChatSettings(selectedUser._id, defaults);
    updateChatSettings(selectedUser._id, defaults);
  };

  const handleRemoveFriend = async () => {
    if (!window.confirm(`Are you sure you want to remove ${selectedUser.username}?`)) return;
    try {
      await axiosInstance.delete(`/users/remove/${selectedUser._id}`);
      toast.success("Friend removed");
      setSelectedUser(null);
      checkAuth();
      onClose();
    } catch {
      toast.error("Failed to remove friend");
    }
  };

  const colors = [
    "",
    "#d97706",
    "#f59e0b",
    "#0f766e",
    "#10b981",
    "#3b82f6",
    "#8b5cf6",
    "#ec4899",
    "#ef4444",
    "#18181b",
  ];

  const isOnline = onlineUsers?.includes(selectedUser._id);

  return (
    <div
      className={`fixed inset-y-0 right-0 w-80 bg-zinc-950 border-l border-white/10 shadow-2xl z-50 transform transition-transform duration-300 ${
        isOpen ? "translate-x-0" : "translate-x-full"
      } flex flex-col`}
    >
      <div className="h-[72px] px-6 border-b border-white/5 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-500/90 block mb-0.5">
            Details
          </span>
          <h2 className="font-bold text-white text-base">Contact Info</h2>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-[4px] hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
        {/* Profile Info */}
        <div className="flex flex-col items-center text-center">
          <div className="mb-4">
            <Avatar user={selectedUser} size="2xl" isOnline={isOnline} />
          </div>
          <h3 className="text-xl font-bold text-white">{selectedUser.username}</h3>
          <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
            {selectedUser.bio || "No bio available"}
          </p>
        </div>

        {/* Customization */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400/90 flex items-center gap-2">
            <Palette className="size-4" /> Chat Ambiance
          </h4>

          <div>
            <p className="text-xs font-medium text-zinc-400 mb-2.5">Accent Glow</p>
            <div className="flex flex-wrap gap-2">
              {colors.map((c, i) => (
                <button
                  key={i}
                  onClick={() => handleColorChange(c)}
                  className={`size-7 rounded-full border-2 transition-all ${
                    selectedColor === c
                      ? "border-amber-400 scale-110"
                      : "border-transparent hover:scale-105"
                  }`}
                  style={{ backgroundColor: c || "#18181b" }}
                  title={c || "Default"}
                />
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-medium text-zinc-400 flex justify-between items-center">
              <span>Background Photo</span>
              {bgImage && (
                <button
                  onClick={clearBackgroundImage}
                  className="text-red-400 text-xs hover:underline"
                >
                  Remove
                </button>
              )}
            </p>
            <div className="relative">
              {bgImage ? (
                <div className="relative h-24 rounded-[4px] overflow-hidden border border-white/15 group">
                  <img
                    src={bgImage}
                    className="w-full h-full object-cover"
                    style={{
                      objectPosition: `${bgPosX}% ${bgPosY}%`,
                      filter: bgGrayscale ? "grayscale(100%)" : "none",
                      opacity: Math.max(0.25, bgOpacity),
                    }}
                    alt="Background"
                  />
                  <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                    <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-white">
                      <ImageIcon className="size-4" /> Change Photo
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                      disabled={isUploading}
                    />
                  </label>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center h-22 border border-dashed border-white/15 rounded-[4px] cursor-pointer hover:border-amber-500/40 hover:bg-white/[0.02] transition-all">
                  <ImageIcon className="size-5 text-zinc-500 mb-1" />
                  <span className="text-xs font-medium text-zinc-400">Upload Backdrop Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                    disabled={isUploading}
                  />
                </label>
              )}
              {isUploading && (
                <div className="absolute inset-0 bg-zinc-950/80 flex items-center justify-center rounded-[4px] z-10">
                  <div className="size-5 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
                </div>
              )}
            </div>

            {/* Live Background Adjustment Controls */}
            {bgImage && (
              <div className="p-3 rounded-[4px] bg-[#111116] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <SlidersHorizontal className="size-3.5" /> Adjust Photo
                  </span>
                  <button
                    type="button"
                    onClick={resetBgAdjustments}
                    className="text-[10px] font-semibold text-zinc-400 hover:text-white flex items-center gap-1"
                  >
                    <RotateCcw className="size-3" /> Reset
                  </button>
                </div>

                {/* Opacity */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-zinc-400">
                    <span>Visibility / Opacity</span>
                    <span className="font-mono text-amber-300">{Math.round(bgOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.05}
                    value={bgOpacity}
                    onChange={(e) => handleBgAdjust({ bgOpacity: parseFloat(e.target.value) })}
                    onPointerUp={(e) => commitBgAdjust({ bgOpacity: parseFloat(e.currentTarget.value) })}
                    className="w-full h-1.5 bg-zinc-800 rounded-[2px] appearance-none cursor-pointer accent-amber-500"
                  />
                </div>

                {/* Blur */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-zinc-400">
                    <span>Blur</span>
                    <span className="font-mono text-amber-300">{bgBlur}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    value={bgBlur}
                    onChange={(e) => handleBgAdjust({ bgBlur: parseInt(e.target.value, 10) })}
                    onPointerUp={(e) => commitBgAdjust({ bgBlur: parseInt(e.currentTarget.value, 10) })}
                    className="w-full h-1.5 bg-zinc-800 rounded-[2px] appearance-none cursor-pointer accent-amber-500"
                  />
                </div>

                {/* Zoom / Scale */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-zinc-400">
                    <span>Zoom</span>
                    <span className="font-mono text-amber-300">{bgScale}%</span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={200}
                    step={5}
                    value={bgScale}
                    onChange={(e) => handleBgAdjust({ bgScale: parseInt(e.target.value, 10) })}
                    onPointerUp={(e) => commitBgAdjust({ bgScale: parseInt(e.currentTarget.value, 10) })}
                    className="w-full h-1.5 bg-zinc-800 rounded-[2px] appearance-none cursor-pointer accent-amber-500"
                  />
                </div>

                {/* Position X & Y */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-zinc-400">
                      <span>Align X</span>
                      <span className="font-mono text-amber-300">{bgPosX}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={2}
                      value={bgPosX}
                      onChange={(e) => handleBgAdjust({ bgPosX: parseInt(e.target.value, 10) })}
                      onPointerUp={(e) => commitBgAdjust({ bgPosX: parseInt(e.currentTarget.value, 10) })}
                      className="w-full h-1.5 bg-zinc-800 rounded-[2px] appearance-none cursor-pointer accent-amber-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-zinc-400">
                      <span>Align Y</span>
                      <span className="font-mono text-amber-300">{bgPosY}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={2}
                      value={bgPosY}
                      onChange={(e) => handleBgAdjust({ bgPosY: parseInt(e.target.value, 10) })}
                      onPointerUp={(e) => commitBgAdjust({ bgPosY: parseInt(e.currentTarget.value, 10) })}
                      className="w-full h-1.5 bg-zinc-800 rounded-[2px] appearance-none cursor-pointer accent-amber-500"
                    />
                  </div>
                </div>

                {/* Color vs Monochrome Toggle + Save */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !bgGrayscale;
                      handleBgAdjust({ bgGrayscale: next });
                      commitBgAdjust({ bgGrayscale: next });
                    }}
                    className={`flex-1 py-1.5 rounded-[3px] text-[11px] font-semibold border transition-colors ${
                      bgGrayscale
                        ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                        : "bg-white/5 border-white/10 text-zinc-300 hover:text-white"
                    }`}
                  >
                    {bgGrayscale ? "B&W Mode" : "Full Color"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateChatSettings(selectedUser._id, {
                        bgOpacity,
                        bgBlur,
                        bgScale,
                        bgPosX,
                        bgPosY,
                        bgGrayscale,
                      })
                    }
                    className="flex-1 py-1.5 rounded-[3px] bg-amber-500 hover:bg-amber-400 text-[#09090B] text-[11px] font-bold transition-colors"
                  >
                    Save Look
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mutual Friends */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
            <Users className="size-4 text-amber-400" /> Mutual Friends ({mutualFriends?.length || 0})
          </h4>

          <div className="space-y-2">
            {isMutualFriendsLoading ? (
              <p className="text-xs text-zinc-500 text-center py-4">Loading mutual friends...</p>
            ) : !mutualFriends || mutualFriends.length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-4">No mutual friends yet</p>
            ) : (
              mutualFriends.map((mf) => (
                <div
                  key={mf._id}
                  className="flex items-center gap-3 p-2 rounded-[4px] hover:bg-white/5 transition-colors"
                >
                  <Avatar user={mf} size="xs" />
                  <span className="text-sm font-medium text-white truncate">{mf.username}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="p-4 border-t border-white/5 bg-red-500/[0.03] mt-auto">
        <button
          onClick={handleRemoveFriend}
          className="w-full py-2.5 rounded-[4px] bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 text-xs font-semibold flex items-center justify-center gap-2 transition-colors border border-red-500/20"
        >
          <UserMinus className="size-4" /> Remove Friend
        </button>
      </div>
    </div>
  );
};

export default FriendProfileSidebar;
