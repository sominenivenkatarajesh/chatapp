import { useState, useRef, useEffect, useCallback } from "react";
import { useMusicStore } from "../store/useMusicStore";
import { useAuthStore } from "../store/useAuthStore";
import ReactPlayer from "react-player";
import {
  Search,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  X,
  Minus,
  Maximize2,
  Music,
  Plus,
  Loader,
  Heart,
  ListMusic,
  ChevronDown,
  ChevronRight,
  Volume2,
  VolumeX,
  Users,
  Crown,
  Shield,
  ShieldCheck,
  UserX,
  LogOut,
  Power,
  Tv,
  GripVertical,
} from "lucide-react";
import { motion as Motion, AnimatePresence, useDragControls } from "framer-motion";
import toast from "react-hot-toast";

const decodeHtmlEntities = (str) => {
  if (!str || typeof str !== "string") return "";
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)));
};

const parseDurationText = (text) => {
  if (!text || typeof text !== "string") return 0;
  const parts = text.split(":").map(Number);
  if (parts.some(Number.isNaN)) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
};

const formatClock = (seconds) => {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

const MusicPlayer = () => {
  const {
    roomId,
    hostId,
    coAdmins,
    members,
    queue,
    isPlaying,
    currentTime,
    currentVideo,
    isPlayerOpen,
    searchResults,
    isSearching,
    searchSongs,
    addToQueue,
    playSongNow,
    playNext,
    syncState,
    leaveRoom,
    togglePermission,
    kickMember,
    closeRoom,
    favorites,
    playlists,
    fetchFavorites,
    toggleFavorite,
    fetchPlaylists,
    createPlaylist,
    addToPlaylist,
  } = useMusicStore();

  const authUser = useAuthStore((state) => state.authUser);
  const isHost = hostId === authUser?._id;
  const isCoAdmin = (coAdmins || []).includes(authUser?._id);
  const canManage = isHost || isCoAdmin;

  const [query, setQuery] = useState("");
  const [durationState, setDurationState] = useState({ videoId: null, seconds: 0 });
  const [playedState, setPlayedState] = useState({
    videoId: null,
    storeBaseTime: 0,
    localSeconds: 0,
  });
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [boxWidth, setBoxWidth] = useState(348);
  const [contentHeight, setContentHeight] = useState(230);
  const [activeTab, setActiveTab] = useState("search"); // 'search', 'favorites', 'playlists', 'members'
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [expandedPlaylist, setExpandedPlaylist] = useState(null);

  const playerRef = useRef(null);
  const constraintsRef = useRef(null);
  const lastSyncedSecondRef = useRef(0);
  const endedTriggeredForRef = useRef(null);
  const resumeTimeRef = useRef(0);
  const dragControls = useDragControls();

  const currentVideoId = currentVideo?.videoId || null;
  const baseStoreTime = currentTime || 0;

  const playedTime =
    playedState.videoId === currentVideoId &&
    playedState.storeBaseTime === baseStoreTime
      ? playedState.localSeconds
      : baseStoreTime;

  const effectiveDuration =
    (durationState.videoId === currentVideoId && durationState.seconds > 0
      ? durationState.seconds
      : parseDurationText(currentVideo?.duration)) || 0;

  useEffect(() => {
    if (isPlayerOpen) {
      fetchFavorites();
      fetchPlaylists();
    }
  }, [isPlayerOpen, fetchFavorites, fetchPlaylists]);

  // Reset sync cursor and completion guard when track changes
  useEffect(() => {
    lastSyncedSecondRef.current = 0;
    endedTriggeredForRef.current = null;
    resumeTimeRef.current = 0;
  }, [currentVideoId]);

  // Sync volume & mute directly to ReactPlayer v3 / HTMLMediaElement ref
  useEffect(() => {
    const el = playerRef.current;
    if (!el) return;
    try {
      el.volume = isMuted ? 0 : volume;
      el.muted = isMuted;
    } catch {
      // Element may still be upgrading
    }
  }, [volume, isMuted, currentVideoId]);

  // Smart auto-advance to queue OR next track in active search/favorites/playlist
  const handleAdvanceNext = useCallback(
    (isAuto = false) => {
      if (!canManage) {
        if (!isAuto) {
          toast("Only room admin or co-admins can skip tracks", { icon: "🔒" });
        }
        return;
      }

      if (queue.length > 0) {
        playNext();
        return;
      }

      // Find the list containing the currently playing track
      const candidateLists = [
        searchResults,
        favorites,
        ...(playlists || []).map((p) => p.songs || []),
      ].filter((list) => Array.isArray(list) && list.length > 0);

      let sourceList =
        candidateLists.find((list) =>
          list.some((item) => item.videoId === currentVideoId)
        ) || candidateLists[0];

      if (sourceList && sourceList.length > 0) {
        const idx = sourceList.findIndex((item) => item.videoId === currentVideoId);
        if (sourceList.length === 1 && idx === 0) {
          // Only one song available — let queue finish cleanly on auto-end
          if (isAuto) {
            playNext();
          }
          return;
        }
        const nextIndex = idx >= 0 ? (idx + 1) % sourceList.length : 0;
        const nextVideo = sourceList[nextIndex];
        if (nextVideo) {
          playSongNow(nextVideo);
          return;
        }
      }

      playNext();
    },
    [canManage, queue.length, playNext, searchResults, favorites, playlists, currentVideoId, playSongNow]
  );

  // Poll playback clock reliably every 500ms & auto-advance if track completes
  useEffect(() => {
    if (!currentVideoId || !isPlaying) return undefined;
    const interval = setInterval(() => {
      const el = playerRef.current;
      if (!el) return;
      const secs = Number(el.currentTime);
      const dur = Number(el.duration);
      if (Number.isFinite(dur) && dur > 0) {
        setDurationState({ videoId: currentVideoId, seconds: dur });
      }
      if (Number.isFinite(secs) && secs >= 0) {
        setPlayedState({
          videoId: currentVideoId,
          storeBaseTime: baseStoreTime,
          localSeconds: secs,
        });
        if (isHost && Math.floor(secs) - lastSyncedSecondRef.current >= 5) {
          lastSyncedSecondRef.current = Math.floor(secs);
          syncState(true, secs);
        }
        // Fallback auto-next if track reaches the end and YouTube's ended event is delayed
        const targetDur = Number.isFinite(dur) && dur > 0 ? dur : effectiveDuration;
        if (
          canManage &&
          targetDur > 4 &&
          secs >= targetDur - 0.5 &&
          endedTriggeredForRef.current !== currentVideoId
        ) {
          endedTriggeredForRef.current = currentVideoId;
          handleAdvanceNext(true);
        }
      }
    }, 500);
    return () => clearInterval(interval);
  }, [
    currentVideoId,
    baseStoreTime,
    isPlaying,
    isHost,
    canManage,
    effectiveDuration,
    syncState,
    handleAdvanceNext,
  ]);

  // Sync incoming remote seeks / time updates for listeners
  useEffect(() => {
    const el = playerRef.current;
    if (!canManage && el && typeof el.currentTime === "number") {
      if (Math.abs(el.currentTime - baseStoreTime) > 2.5) {
        el.currentTime = baseStoreTime;
      }
    }
  }, [baseStoreTime, canManage]);

  // Left-edge X-size drag resize handler
  const startHorizontalResize = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startW = boxWidth;
    const maxAllowed = Math.min(600, window.innerWidth - 24);

    const onMove = (moveEvt) => {
      // Box is right-anchored, so dragging left (smaller clientX) increases width
      const deltaX = startX - moveEvt.clientX;
      setBoxWidth(Math.max(270, Math.min(maxAllowed, startW + deltaX)));
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  // Bottom-left XY corner resize handler
  const startCornerResize = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const startW = boxWidth;
    const startH = contentHeight;
    const maxAllowedW = Math.min(600, window.innerWidth - 24);

    const onMove = (moveEvt) => {
      const deltaX = startX - moveEvt.clientX;
      const deltaY = moveEvt.clientY - startY;
      setBoxWidth(Math.max(270, Math.min(maxAllowedW, startW + deltaX)));
      setContentHeight(Math.max(150, Math.min(420, startH + deltaY)));
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const handleDurationChange = (e) => {
    const d = e?.currentTarget?.duration ?? playerRef.current?.duration ?? 0;
    if (Number.isFinite(d) && d > 0 && currentVideoId) {
      setDurationState({ videoId: currentVideoId, seconds: d });
    }
  };

  const handleLoadedMetadata = (e) => {
    handleDurationChange(e);
    if (resumeTimeRef.current > 1 && playerRef.current) {
      playerRef.current.currentTime = resumeTimeRef.current;
      resumeTimeRef.current = 0;
    }
  };

  const handleTimeUpdate = (e) => {
    const secs = e?.currentTarget?.currentTime ?? playerRef.current?.currentTime ?? 0;
    if (Number.isFinite(secs) && secs >= 0 && currentVideoId) {
      setPlayedState({
        videoId: currentVideoId,
        storeBaseTime: baseStoreTime,
        localSeconds: secs,
      });
      if (isHost && isPlaying && Math.floor(secs) - lastSyncedSecondRef.current >= 5) {
        lastSyncedSecondRef.current = Math.floor(secs);
        syncState(true, secs);
      }
    }
  };

  const handleTrackEnded = () => {
    if (endedTriggeredForRef.current === currentVideoId) return;
    endedTriggeredForRef.current = currentVideoId;
    handleAdvanceNext(true);
  };

  const handlePlayerError = () => {
    toast.error("This video restricts embedded playback — skipping or try another version.");
    if (canManage && (queue.length > 0 || searchResults.length > 1)) {
      handleAdvanceNext(true);
    }
  };

  const handleSeek = (e) => {
    if (!canManage) {
      toast("Only room admin or co-admins can adjust playback", { icon: "🔒" });
      return;
    }
    const time = parseFloat(e.target.value);
    if (currentVideoId) {
      setPlayedState({
        videoId: currentVideoId,
        storeBaseTime: time,
        localSeconds: time,
      });
    }
    if (playerRef.current) {
      playerRef.current.currentTime = time;
    }
    lastSyncedSecondRef.current = Math.floor(time);
    syncState(isPlaying, time);
  };

  const handlePlay = () => {
    if (!canManage) {
      toast("Only room admin or co-admins can play/pause", { icon: "🔒" });
      return;
    }
    const current = Number(playerRef.current?.currentTime || playedTime || 0);
    playerRef.current?.play?.();
    syncState(true, current);
  };

  const handlePause = () => {
    if (!canManage) {
      toast("Only room admin or co-admins can play/pause", { icon: "🔒" });
      return;
    }
    const current = Number(playerRef.current?.currentTime || playedTime || 0);
    playerRef.current?.pause?.();
    syncState(false, current);
  };

  const handlePlayTrack = (video) => {
    if (!canManage) {
      toast("Only room admin or co-admins can switch tracks", { icon: "🔒" });
      return;
    }
    endedTriggeredForRef.current = null;
    playSongNow(video);
  };

  const handleCancelBox = () => {
    if (canManage) {
      closeRoom();
    } else {
      leaveRoom();
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) searchSongs(query);
  };

  if (!roomId) return null;

  const showFullPlayer = isPlayerOpen && !isMinimized;

  return (
    <>
      {/* Viewport Drag Bounds Reference */}
      <div ref={constraintsRef} className="fixed inset-3 pointer-events-none z-[140]" />

      {/* Always-mounted ReactPlayer v3 Engine so minimizing keeps audio playing seamlessly */}
      {currentVideo && (
        <div
          className={
            showFullPlayer && showVideo
              ? "hidden"
              : "fixed bottom-1 right-1 w-[320px] h-[180px] opacity-[0.005] pointer-events-none -z-50 overflow-hidden"
          }
        >
          {!(showFullPlayer && showVideo) && (
            <ReactPlayer
              ref={playerRef}
              key={currentVideo.videoId}
              src={`https://www.youtube.com/watch?v=${currentVideo.videoId}`}
              playing={isPlaying}
              autoPlay={isPlaying}
              volume={isMuted ? 0 : volume}
              muted={isMuted}
              width="100%"
              height="100%"
              playsInline
              config={{
                youtube: {
                  autoplay: isPlaying ? 1 : 0,
                  playsinline: 1,
                  rel: 0,
                },
              }}
              onDurationChange={handleDurationChange}
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              onEnded={handleTrackEnded}
              onError={handlePlayerError}
              controls={false}
            />
          )}
        </div>
      )}

      <AnimatePresence>
        {isPlayerOpen && isMinimized && (
          <Motion.div
            key="music-mini"
            drag
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={constraintsRef}
            dragElastic={0.04}
            dragMomentum={false}
            initial={{ y: 40, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.96 }}
            className="fixed bottom-20 sm:bottom-5 right-4 w-[280px] rounded-[4px] border border-amber-500/35 bg-[#0c0c10]/95 backdrop-blur-xl shadow-[0_16px_44px_rgba(0,0,0,0.9)] z-[150] flex items-center gap-2.5 p-2"
          >
            {/* Drag Handle + Thumbnail */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="flex items-center gap-2 min-w-0 flex-1 cursor-move"
              title="Drag mini player"
            >
              {currentVideo ? (
                <img
                  src={currentVideo.thumbnail}
                  className="size-9 object-cover rounded-[2px] border border-white/15 shrink-0"
                  alt=""
                />
              ) : (
                <div className="size-9 rounded-[2px] bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <Music className="size-4 text-amber-400" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-white truncate">
                  {currentVideo ? decodeHtmlEntities(currentVideo.title) : `Room #${roomId}`}
                </p>
                <p className="text-[10px] text-amber-400/90 font-mono tabular-nums">
                  {currentVideo
                    ? `${formatClock(playedTime)} / ${formatClock(effectiveDuration)}`
                    : "No track"}
                </p>
              </div>
            </div>

            {/* Small Mini Controls */}
            <div className="flex items-center gap-1 shrink-0">
              {currentVideo && (
                <>
                  <button
                    onClick={isPlaying ? handlePause : handlePlay}
                    className={`p-1.5 rounded-[2px] transition-colors ${
                      !canManage
                        ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                        : "bg-amber-500 text-black hover:bg-amber-400"
                    }`}
                    title={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? (
                      <Pause size={12} fill="currentColor" />
                    ) : (
                      <Play size={12} fill="currentColor" />
                    )}
                  </button>
                  <button
                    onClick={() => handleAdvanceNext(false)}
                    disabled={!canManage}
                    className="p-1.5 rounded-[2px] bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 disabled:opacity-30"
                    title="Next Track"
                  >
                    <SkipForward size={12} />
                  </button>
                </>
              )}
              <button
                onClick={() => {
                  if (showVideo) {
                    resumeTimeRef.current = Number(playerRef.current?.currentTime || playedTime || 0);
                  }
                  setIsMinimized(false);
                }}
                className="p-1.5 rounded-[2px] bg-white/5 hover:bg-amber-500/20 text-zinc-300 hover:text-amber-300 border border-white/10"
                title="Expand Music Box"
              >
                <Maximize2 size={12} />
              </button>
              <button
                onClick={handleCancelBox}
                className="p-1.5 rounded-[2px] bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/25"
                title={canManage ? "End & Cancel Session" : "Leave & Close"}
              >
                <X size={12} />
              </button>
            </div>
          </Motion.div>
        )}

        {showFullPlayer && (
          <Motion.div
            key="music-full"
            drag
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={constraintsRef}
            dragElastic={0.04}
            dragMomentum={false}
            style={{ width: `${boxWidth}px`, maxWidth: "calc(100vw - 1.5rem)", maxHeight: "calc(100vh - 1.5rem)" }}
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            className="fixed bottom-20 sm:bottom-5 right-3 sm:right-5 rounded-[4px] border border-amber-500/25 shadow-[0_24px_64px_rgba(0,0,0,0.92)] overflow-hidden z-[150] flex flex-col bg-[#0c0c10]/95 backdrop-blur-xl"
          >
            {/* Left-edge X-size resize handle */}
            <div
              onPointerDown={startHorizontalResize}
              title="Drag left/right to resize width"
              className="absolute left-0 top-8 bottom-6 w-1.5 cursor-ew-resize z-30 group flex items-center justify-center hover:bg-amber-500/25 transition-colors"
            >
              <div className="w-[2px] h-8 rounded-full bg-white/15 group-hover:bg-amber-400 transition-colors" />
            </div>

            {/* Bottom-left corner XY resize handle */}
            <div
              onPointerDown={startCornerResize}
              title="Drag corner to resize width & height"
              className="absolute left-0 bottom-0 size-3.5 cursor-nesw-resize z-30 flex items-end justify-start p-0.5 text-zinc-500 hover:text-amber-400"
            >
              <div className="size-1.5 border-l-2 border-b-2 border-current" />
            </div>

            {/* Compact Header */}
            <div
              className="flex items-center justify-between px-3 py-2.5 border-b border-white/10 bg-[#121217] cursor-move select-none"
              onPointerDown={(e) => dragControls.start(e)}
            >
              <div className="flex items-center gap-2 min-w-0">
                <GripVertical className="size-3.5 text-zinc-600 shrink-0" />
                <div className="size-7 rounded-[2px] bg-amber-500/15 text-amber-400 flex items-center justify-center border border-amber-500/35 shrink-0">
                  <Music className="size-3.5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-xs text-white tracking-tight truncate">
                    Music Session
                  </h3>
                  <span className="text-[10px] text-amber-400/90 font-medium flex items-center gap-1 truncate">
                    {isHost ? (
                      <span className="flex items-center gap-0.5 text-amber-400 font-bold">
                        <Crown size={10} /> Admin
                      </span>
                    ) : isCoAdmin ? (
                      <span className="flex items-center gap-0.5 text-emerald-400 font-bold">
                        <ShieldCheck size={10} /> DJ
                      </span>
                    ) : (
                      <span className="text-zinc-400 font-medium">Listener</span>
                    )}
                    <span className="text-zinc-500">• #{roomId}</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
                {currentVideo && (
                  <button
                    onClick={() => {
                      resumeTimeRef.current = Number(playerRef.current?.currentTime || playedTime || 0);
                      setShowVideo((prev) => !prev);
                    }}
                    className={`px-1.5 py-1 rounded-[2px] text-[10px] font-semibold flex items-center gap-1 border transition-colors ${
                      showVideo
                        ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                        : "bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white"
                    }`}
                    title={showVideo ? "Hide video" : "Show video"}
                  >
                    <Tv className="size-3" />
                  </button>
                )}
                <button
                  onClick={() => setActiveTab("members")}
                  className={`px-1.5 py-1 rounded-[2px] text-[10px] font-semibold flex items-center gap-1 border transition-colors ${
                    activeTab === "members"
                      ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                      : "bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white"
                  }`}
                  title="Members"
                >
                  <Users className="size-3" />
                  <span>{members?.length || 1}</span>
                </button>
                <button
                  onClick={() => {
                    if (showVideo) {
                      resumeTimeRef.current = Number(playerRef.current?.currentTime || playedTime || 0);
                    }
                    setIsMinimized(true);
                  }}
                  className="p-1 rounded-[2px] border border-white/10 bg-white/[0.03] hover:bg-amber-500/20 text-zinc-400 hover:text-amber-300 transition-colors"
                  title="Minimize to mini bar"
                >
                  <Minus className="size-3.5" />
                </button>
                <button
                  onClick={handleCancelBox}
                  className="p-1 rounded-[2px] border border-red-500/25 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white transition-colors"
                  title={canManage ? "Cancel & End Session" : "Cancel & Leave"}
                >
                  <X className="size-3.5" />
                </button>
              </div>
            </div>

            {/* Inline Video View when Video toggle is active */}
            {currentVideo && showVideo && (
              <div className="w-full aspect-video bg-black border-b border-white/10 relative">
                <ReactPlayer
                  ref={playerRef}
                  key={currentVideo.videoId}
                  src={`https://www.youtube.com/watch?v=${currentVideo.videoId}`}
                  playing={isPlaying}
                  autoPlay={isPlaying}
                  volume={isMuted ? 0 : volume}
                  muted={isMuted}
                  width="100%"
                  height="100%"
                  playsInline
                  config={{
                    youtube: {
                      autoplay: isPlaying ? 1 : 0,
                      playsinline: 1,
                      rel: 0,
                    },
                  }}
                  onDurationChange={handleDurationChange}
                  onLoadedMetadata={handleDurationChange}
                  onTimeUpdate={handleTimeUpdate}
                  onEnded={handleTrackEnded}
                  onError={handlePlayerError}
                  controls
                />
              </div>
            )}

            {/* Compact Now Playing */}
            <div className="px-3 py-2.5 border-b border-white/10 flex gap-3 items-center bg-[#09090c]">
              {currentVideo ? (
                <>
                  <img
                    src={currentVideo.thumbnail}
                    className="size-11 object-cover rounded-[2px] border border-white/15 shrink-0"
                    alt=""
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-xs truncate text-white">
                      {decodeHtmlEntities(currentVideo.title)}
                    </p>
                    <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                      {decodeHtmlEntities(currentVideo.author)}
                    </p>
                  </div>
                </>
              ) : (
                <div className="flex-1 text-center py-2 text-zinc-500 text-[11px] uppercase tracking-wider font-medium">
                  No song playing — search below
                </div>
              )}
            </div>

            {/* Small Compact Playback Controls */}
            {currentVideo && (
              <div className="flex flex-col gap-2 px-3 py-2.5 bg-[#111116] border-b border-white/10">
                {!canManage && (
                  <div className="px-2 py-1 rounded-[2px] bg-amber-500/10 border border-amber-500/25 flex items-center gap-1.5 text-[10px] text-amber-300 font-medium">
                    <Shield size={10} className="shrink-0" />
                    <span className="truncate">Listening Mode • Admin controls playback</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-zinc-400 font-mono font-medium min-w-[32px] text-right tabular-nums">
                    {formatClock(playedTime)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={effectiveDuration || 0}
                    value={Math.min(playedTime || 0, effectiveDuration || 0)}
                    onChange={handleSeek}
                    disabled={!canManage}
                    className={`flex-1 h-1 rounded-[2px] appearance-none cursor-pointer accent-amber-500 bg-zinc-800 ${
                      !canManage ? "opacity-40 cursor-not-allowed" : ""
                    }`}
                  />
                  <span className="text-[10px] text-zinc-400 font-mono font-medium min-w-[32px] tabular-nums">
                    {formatClock(effectiveDuration)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  {/* Small Volume Control */}
                  <div className="flex items-center gap-1 text-zinc-400">
                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className="p-1 hover:text-white transition-colors"
                      title={isMuted ? "Unmute" : "Mute"}
                    >
                      {isMuted || volume === 0 ? <VolumeX size={13} /> : <Volume2 size={13} />}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={isMuted ? 0 : volume}
                      onChange={(e) => {
                        setVolume(parseFloat(e.target.value));
                        if (isMuted) setIsMuted(false);
                      }}
                      className="w-12 h-1 bg-zinc-800 rounded-[2px] appearance-none cursor-pointer accent-amber-500"
                    />
                  </div>

                  {/* Small Playback Buttons */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        if (!canManage) {
                          toast("Only room admin or co-admins can adjust playback", { icon: "🔒" });
                          return;
                        }
                        const current = Number(playerRef.current?.currentTime || playedTime || 0);
                        const newTime = Math.max(0, current - 10);
                        if (currentVideoId) {
                          setPlayedState({
                            videoId: currentVideoId,
                            storeBaseTime: newTime,
                            localSeconds: newTime,
                          });
                        }
                        if (playerRef.current) playerRef.current.currentTime = newTime;
                        syncState(isPlaying, newTime);
                      }}
                      disabled={!canManage}
                      className={`p-1.5 rounded-[2px] border transition-colors ${
                        !canManage
                          ? "opacity-30 cursor-not-allowed text-zinc-600 border-transparent"
                          : "border-white/10 hover:border-white/25 hover:bg-white/10 text-zinc-300 hover:text-white"
                      }`}
                      title="Rewind 10s"
                    >
                      <SkipBack size={13} />
                    </button>
                    <button
                      onClick={isPlaying ? handlePause : handlePlay}
                      className={`p-2 rounded-[2px] transition-colors font-bold ${
                        !canManage
                          ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/10"
                          : "bg-amber-500 text-black hover:bg-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.35)]"
                      }`}
                      title={!canManage ? "Controlled by Room Admins" : isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? (
                        <Pause size={14} fill="currentColor" />
                      ) : (
                        <Play size={14} fill="currentColor" />
                      )}
                    </button>
                    <button
                      onClick={() => handleAdvanceNext(false)}
                      disabled={!canManage}
                      className={`p-1.5 rounded-[2px] border transition-colors ${
                        !canManage
                          ? "opacity-30 cursor-not-allowed text-zinc-600 border-transparent"
                          : "border-white/10 hover:border-white/25 hover:bg-white/10 text-zinc-300 hover:text-white"
                      }`}
                      title="Next Track"
                    >
                      <SkipForward size={13} />
                    </button>
                  </div>

                  <span className="text-[9px] text-amber-400/90 font-mono font-bold tracking-wider">
                    {isPlaying ? "PLAYING" : "PAUSED"}
                  </span>
                </div>
              </div>
            )}

            {/* Compact Tabs */}
            <div className="flex border-b border-white/10 bg-[#0d0d12]">
              <button
                onClick={() => setActiveTab("search")}
                className={`flex-1 py-2 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                  activeTab === "search"
                    ? "text-amber-400 border-b-2 border-amber-500 bg-amber-500/10"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Search size={11} /> Search
              </button>
              <button
                onClick={() => setActiveTab("favorites")}
                className={`flex-1 py-2 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                  activeTab === "favorites"
                    ? "text-amber-400 border-b-2 border-amber-500 bg-amber-500/10"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Heart size={11} /> Favs
              </button>
              <button
                onClick={() => setActiveTab("playlists")}
                className={`flex-1 py-2 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                  activeTab === "playlists"
                    ? "text-amber-400 border-b-2 border-amber-500 bg-amber-500/10"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <ListMusic size={11} /> Lists
              </button>
              <button
                onClick={() => setActiveTab("members")}
                className={`flex-1 py-2 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                  activeTab === "members"
                    ? "text-amber-400 border-b-2 border-amber-500 bg-amber-500/10"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Users size={11} /> ({members?.length || 1})
              </button>
            </div>

            {/* Content Area (height resizable via corner drag) */}
            <div
              style={{ height: `${contentHeight}px` }}
              className="p-2.5 flex flex-col gap-2 overflow-hidden bg-[#0c0c10]"
            >
              {activeTab === "search" && (
                <>
                  <form onSubmit={handleSearch} className="flex gap-1.5">
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search YouTube tracks..."
                      className="flex-1 bg-[#14141a] border border-zinc-800 rounded-[2px] px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 transition-all"
                    />
                    <button
                      type="submit"
                      className="px-2.5 py-1.5 bg-amber-500/15 border border-amber-500/35 text-amber-400 rounded-[2px] hover:bg-amber-500 hover:text-black transition-colors"
                    >
                      {isSearching ? (
                        <Loader className="size-3.5 animate-spin" />
                      ) : (
                        <Search className="size-3.5" />
                      )}
                    </button>
                  </form>

                  <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-1">
                    {searchResults.length > 0 ? (
                      searchResults.map((video) => {
                        const isFavorited = favorites.some((f) => f.videoId === video.videoId);
                        const isCurrent = currentVideoId === video.videoId;
                        return (
                          <div
                            key={video.videoId}
                            className={`flex items-center gap-2 p-1.5 rounded-[2px] group transition-colors border ${
                              isCurrent
                                ? "bg-amber-500/10 border-amber-500/35"
                                : "hover:bg-white/[0.04] border-white/[0.04] hover:border-amber-500/25"
                            }`}
                          >
                            <img
                              src={video.thumbnail}
                              className="w-10 h-7 object-cover rounded-[2px] border border-white/10 shrink-0"
                              alt=""
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-semibold truncate text-zinc-100">
                                {decodeHtmlEntities(video.title)}
                              </p>
                              <p className="text-[10px] text-zinc-500 font-mono">
                                {video.duration}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => handlePlayTrack(video)}
                                className="p-1 bg-amber-500 text-black rounded-[2px] transition-colors hover:bg-amber-400"
                                title="Play Now"
                              >
                                <Play size={11} fill="currentColor" />
                              </button>

                              <button
                                onClick={() => toggleFavorite(video)}
                                className={`p-1 rounded-[2px] transition-colors ${
                                  isFavorited
                                    ? "text-red-500 bg-red-500/10"
                                    : "text-zinc-400 hover:text-red-500 hover:bg-red-500/10"
                                }`}
                                title={isFavorited ? "Remove from Favorites" : "Add to Favorites"}
                              >
                                <Heart size={11} fill={isFavorited ? "currentColor" : "none"} />
                              </button>

                              <div className="relative group/menu">
                                <button
                                  className="p-1 text-zinc-400 hover:text-amber-400 hover:bg-amber-500/10 rounded-[2px] transition-colors"
                                  title="Add to Playlist"
                                >
                                  <ListMusic size={11} />
                                </button>
                                {playlists.length > 0 && (
                                  <div className="absolute bottom-full right-0 mb-1 hidden group-hover/menu:flex flex-col bg-zinc-900 rounded-[3px] shadow-xl overflow-hidden border border-white/15 z-[200] w-32 pb-1">
                                    <div className="px-2 py-1 text-[9px] font-bold text-zinc-400 uppercase tracking-wider bg-zinc-950/80 border-b border-white/10">
                                      Playlists
                                    </div>
                                    {playlists.map((p) => (
                                      <button
                                        key={p._id}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          addToPlaylist(p._id, video);
                                        }}
                                        className="px-2.5 py-1 text-[11px] text-left text-zinc-300 hover:bg-amber-500/20 hover:text-amber-300 transition-colors truncate"
                                      >
                                        {p.name}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <button
                                onClick={() => addToQueue(video)}
                                className="p-1 bg-amber-500/20 border border-amber-500/30 text-amber-400 rounded-[2px] transition-colors hover:bg-amber-500 hover:text-black"
                                title="Add to Queue"
                              >
                                <Plus size={11} />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex flex-col gap-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                          Up Next ({queue.length})
                        </p>
                        {queue.map((video, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-2 p-1.5 bg-[#14141a] border border-white/5 rounded-[2px]"
                          >
                            <img
                              src={video.thumbnail}
                              className="w-8 h-6 object-cover rounded-[2px] opacity-80"
                              alt=""
                            />
                            <p className="text-[11px] truncate flex-1 text-zinc-300">
                              {decodeHtmlEntities(video.title)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {activeTab === "favorites" && (
                <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-1">
                  {favorites.length > 0 ? (
                    favorites.map((video) => (
                      <div
                        key={video.videoId}
                        className="flex items-center gap-2 p-1.5 hover:bg-white/[0.04] border border-white/[0.04] hover:border-amber-500/25 rounded-[2px] group transition-colors"
                      >
                        <img
                          src={video.thumbnail}
                          className="w-10 h-7 object-cover rounded-[2px]"
                          alt=""
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-semibold truncate text-zinc-200">
                            {decodeHtmlEntities(video.title)}
                          </p>
                          <p className="text-[10px] text-zinc-500 font-mono">{video.duration}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => handlePlayTrack(video)}
                            className="p-1 bg-amber-500 text-black rounded-[2px] transition-colors hover:bg-amber-400"
                            title="Play Now"
                          >
                            <Play size={11} fill="currentColor" />
                          </button>
                          <button
                            onClick={() => toggleFavorite(video)}
                            className="p-1 text-red-500 bg-red-500/10 rounded-[2px] hover:bg-red-500/20 transition-colors"
                            title="Remove from Favorites"
                          >
                            <Heart size={11} fill="currentColor" />
                          </button>
                          <button
                            onClick={() => addToQueue(video)}
                            className="p-1 bg-amber-500/20 text-amber-400 rounded-[2px] transition-colors hover:bg-amber-500 hover:text-black"
                            title="Add to Queue"
                          >
                            <Plus size={11} />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 text-xs gap-1.5">
                      <Heart size={22} className="opacity-20" />
                      <p>No favorites saved yet.</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "playlists" && (
                <div className="flex-1 flex flex-col min-h-0">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (newPlaylistName.trim()) {
                        createPlaylist(newPlaylistName);
                        setNewPlaylistName("");
                      }
                    }}
                    className="flex gap-1.5 mb-2"
                  >
                    <input
                      type="text"
                      value={newPlaylistName}
                      onChange={(e) => setNewPlaylistName(e.target.value)}
                      placeholder="New playlist title..."
                      className="flex-1 bg-[#14141a] border border-zinc-800 rounded-[2px] px-2.5 py-1 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 transition-all"
                    />
                    <button
                      type="submit"
                      className="px-2.5 bg-amber-500/15 border border-amber-500/35 text-amber-400 rounded-[2px] hover:bg-amber-500 hover:text-black transition-colors text-[11px] font-bold"
                    >
                      Create
                    </button>
                  </form>

                  <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-1.5">
                    {playlists.length > 0 ? (
                      playlists.map((playlist) => (
                        <div
                          key={playlist._id}
                          className="flex flex-col bg-[#121217] rounded-[2px] border border-white/10 overflow-hidden"
                        >
                          <button
                            onClick={() =>
                              setExpandedPlaylist(
                                expandedPlaylist === playlist._id ? null : playlist._id
                              )
                            }
                            className="flex items-center justify-between p-2 hover:bg-white/5 transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <ListMusic size={12} className="text-amber-400" />
                              <span className="text-[11px] font-semibold text-white">
                                {playlist.name}
                              </span>
                              <span className="text-[10px] text-zinc-500">
                                ({playlist.songs.length})
                              </span>
                            </div>
                            {expandedPlaylist === playlist._id ? (
                              <ChevronDown size={12} className="text-zinc-400" />
                            ) : (
                              <ChevronRight size={12} className="text-zinc-400" />
                            )}
                          </button>

                          <AnimatePresence>
                            {expandedPlaylist === playlist._id && (
                              <Motion.div
                                initial={{ height: 0 }}
                                animate={{ height: "auto" }}
                                exit={{ height: 0 }}
                                className="overflow-hidden bg-black/40"
                              >
                                <div className="p-1.5 flex flex-col gap-1">
                                  {playlist.songs.length > 0 ? (
                                    playlist.songs.map((video) => (
                                      <div
                                        key={video.videoId}
                                        className="flex items-center gap-2 p-1 hover:bg-white/5 rounded-[2px] group"
                                      >
                                        <img
                                          src={video.thumbnail}
                                          className="w-7 h-5 object-cover rounded-[2px] opacity-80"
                                          alt=""
                                        />
                                        <div className="flex-1 min-w-0">
                                          <p className="text-[11px] truncate text-zinc-300">
                                            {decodeHtmlEntities(video.title)}
                                          </p>
                                        </div>
                                        <div className="flex items-center gap-1 shrink-0">
                                          <button
                                            onClick={() => handlePlayTrack(video)}
                                            className="p-1 text-amber-400 hover:bg-amber-500/20 rounded-[2px]"
                                            title="Play Now"
                                          >
                                            <Play size={11} fill="currentColor" />
                                          </button>
                                          <button
                                            onClick={() => addToQueue(video)}
                                            className="p-1 text-zinc-400 hover:text-amber-400 hover:bg-white/10 rounded-[2px]"
                                            title="Add to Queue"
                                          >
                                            <Plus size={11} />
                                          </button>
                                        </div>
                                      </div>
                                    ))
                                  ) : (
                                    <p className="text-[11px] text-zinc-500 text-center py-1.5">
                                      Playlist is empty
                                    </p>
                                  )}
                                </div>
                              </Motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ))
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 text-xs gap-1.5">
                        <ListMusic size={22} className="opacity-20" />
                        <p>No playlists created yet.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "members" && (
                <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto custom-scrollbar">
                  <div className="flex items-center justify-between px-1 pb-1 border-b border-white/10">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      Participants ({members?.length || 1})
                    </span>
                    <span className="text-[10px] text-zinc-500 font-medium">
                      {isHost ? "Admin" : isCoAdmin ? "Co-Admin" : "Listener"}
                    </span>
                  </div>

                  {members && members.length > 0 ? (
                    members.map((member) => {
                      const memberIsHost = member.userId === hostId;
                      const memberIsCoAdmin = (coAdmins || []).includes(member.userId);
                      const isSelf = member.userId === authUser?._id;

                      return (
                        <div
                          key={member.userId}
                          className="flex items-center justify-between p-1.5 rounded-[2px] bg-white/[0.03] border border-white/10 gap-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="size-7 rounded-[2px] overflow-hidden bg-zinc-800 border border-white/10 flex items-center justify-center shrink-0">
                              {member.profilePic ? (
                                <img src={member.profilePic} alt="" className="size-full object-cover" />
                              ) : (
                                <span className="text-[10px] font-bold text-zinc-300">
                                  {(member.username || "U")[0].toUpperCase()}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold text-white truncate">
                                {member.username} {isSelf && <span className="text-zinc-500">(You)</span>}
                              </p>
                              <span className="text-[9px] text-zinc-400">
                                {memberIsHost ? "Admin" : memberIsCoAdmin ? "DJ" : "Listener"}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {isHost && !memberIsHost && (
                              <button
                                onClick={() => togglePermission(member.userId, !memberIsCoAdmin)}
                                className={`px-1.5 py-0.5 rounded-[2px] text-[10px] flex items-center gap-1 border ${
                                  memberIsCoAdmin
                                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                                    : "bg-white/5 text-zinc-400 hover:text-amber-400 border-white/10"
                                }`}
                              >
                                <ShieldCheck size={10} />
                                <span>{memberIsCoAdmin ? "DJ" : "Grant"}</span>
                              </button>
                            )}

                            {canManage && !memberIsHost && !isSelf && (isHost || !memberIsCoAdmin) && (
                              <button
                                onClick={() => kickMember(member.userId)}
                                className="p-1 rounded-[2px] text-zinc-400 hover:text-red-400 hover:bg-red-500/15"
                                title="Remove"
                              >
                                <UserX size={12} />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-4 text-zinc-500 text-xs">
                      No members detected.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Compact Footer */}
            <div className="px-2.5 py-2 border-t border-white/10 bg-[#121217] flex gap-1.5">
              {canManage && (
                <button
                  onClick={closeRoom}
                  className="flex-1 py-1.5 text-[11px] font-semibold text-red-400 bg-red-500/10 hover:bg-red-500 hover:text-white rounded-[2px] transition-colors border border-red-500/30 flex items-center justify-center gap-1"
                  title="End Session"
                >
                  <Power size={11} /> End
                </button>
              )}
              <button
                onClick={leaveRoom}
                className={`py-1.5 text-[11px] font-semibold text-zinc-300 bg-white/5 hover:bg-white/10 hover:text-white rounded-[2px] transition-colors border border-white/10 flex items-center justify-center gap-1 ${
                  canManage ? "flex-1" : "w-full"
                }`}
              >
                <LogOut size={11} /> Leave
              </button>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default MusicPlayer;
