import { useEffect, useState } from "react";
import { motion as Motion } from "framer-motion";
import {
  Disc3,
  Headphones,
  Mic,
  MicOff,
  Pause,
  PhoneOff,
  Play,
  Sparkles,
  Video,
  VideoOff,
} from "lucide-react";

const LEFT_EQ_BARS = [
  { base: 14, dur: "0.72s", delay: "0.05s" },
  { base: 26, dur: "0.58s", delay: "0.18s" },
  { base: 34, dur: "0.84s", delay: "0.10s" },
  { base: 22, dur: "0.64s", delay: "0.28s" },
  { base: 30, dur: "0.78s", delay: "0.02s" },
  { base: 16, dur: "0.68s", delay: "0.22s" },
];

const RIGHT_EQ_BARS = [
  { base: 18, dur: "0.66s", delay: "0.14s" },
  { base: 32, dur: "0.82s", delay: "0.04s" },
  { base: 24, dur: "0.60s", delay: "0.25s" },
  { base: 36, dur: "0.76s", delay: "0.12s" },
  { base: 20, dur: "0.70s", delay: "0.30s" },
  { base: 14, dur: "0.62s", delay: "0.08s" },
];

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

const StudioPortraitMaya = () => (
  <svg viewBox="0 0 160 210" className="w-full h-full object-cover" aria-hidden="true">
    <defs>
      <linearGradient id="mayaBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#261B12" />
        <stop offset="55%" stopColor="#131217" />
        <stop offset="100%" stopColor="#09090B" />
      </linearGradient>
      <radialGradient id="mayaLamp" cx="80%" cy="20%" r="54%">
        <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.48" />
        <stop offset="50%" stopColor="#D97706" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="mayaSkin" cx="42%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#F6CCA9" />
        <stop offset="58%" stopColor="#D99C76" />
        <stop offset="100%" stopColor="#9C6042" />
      </radialGradient>
      <linearGradient id="mayaHair" x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stopColor="#3B2318" />
        <stop offset="55%" stopColor="#1A110F" />
        <stop offset="100%" stopColor="#0C090A" />
      </linearGradient>
      <linearGradient id="mayaCoat" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#2B2629" />
        <stop offset="100%" stopColor="#111115" />
      </linearGradient>
    </defs>

    <rect width="160" height="210" fill="url(#mayaBg)" />
    <rect width="160" height="210" fill="url(#mayaLamp)" />
    <circle cx="28" cy="40" r="10" fill="#FBBF24" opacity="0.22" />
    <circle cx="132" cy="54" r="16" fill="#F59E0B" opacity="0.18" />
    <circle cx="122" cy="28" r="4" fill="#FDE68A" opacity="0.4" />

    {/* Layered back hair */}
    <path
      d="M40 98 C36 60, 52 32, 82 32 C112 32, 128 60, 124 98 C122 126, 115 148, 108 158 L50 158 C43 144, 41 122, 40 98 Z"
      fill="url(#mayaHair)"
    />
    <path
      d="M84 33 C111 34, 124 60, 121 98"
      fill="none"
      stroke="#FBBF24"
      strokeOpacity="0.42"
      strokeWidth="2.2"
      strokeLinecap="round"
    />

    {/* Shoulders & knit sweater */}
    <path
      d="M20 210 C24 166, 46 146, 80 146 C114 146, 136 166, 140 210 Z"
      fill="url(#mayaCoat)"
    />
    <path d="M58 148 Q80 166 102 148" fill="none" stroke="#F59E0B" strokeOpacity="0.25" strokeWidth="1.4" />

    {/* Neck + soft chin shadow */}
    <path d="M68 124 L68 150 Q80 158 92 150 L92 124 Z" fill="#C48664" />
    <ellipse cx="80" cy="130" rx="13" ry="6.5" fill="#8C5238" opacity="0.5" />

    {/* Face */}
    <path
      d="M54 78 C54 55, 65 44, 80 44 C95 44, 106 55, 106 78 C106 105, 95 128, 80 130 C65 128, 54 105, 54 78 Z"
      fill="url(#mayaSkin)"
    />
    {/* Subtle cheek blush & warm rim highlight */}
    <ellipse cx="64" cy="96" rx="6" ry="3.5" fill="#E07A68" opacity="0.22" />
    <ellipse cx="96" cy="96" rx="6" ry="3.5" fill="#E07A68" opacity="0.22" />
    <path d="M104 74 C105 94, 98 115, 86 125" fill="none" stroke="#FDE68A" strokeOpacity="0.28" strokeWidth="1.6" strokeLinecap="round" />

    {/* Brows & expressive eyes */}
    <path d="M62 75 Q68 71.5 74 74" fill="none" stroke="#2D1B14" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M86 74 Q92 71.5 98 75" fill="none" stroke="#2D1B14" strokeWidth="2.1" strokeLinecap="round" />
    <ellipse cx="69" cy="83" rx="4.2" ry="2.8" fill="#FAF5F0" opacity="0.88" />
    <ellipse cx="91" cy="83" rx="4.2" ry="2.8" fill="#FAF5F0" opacity="0.88" />
    <circle cx="69" cy="83" r="2.6" fill="#2A1B16" />
    <circle cx="91" cy="83" r="2.6" fill="#2A1B16" />
    <circle cx="69.8" cy="82.1" r="0.9" fill="#FFFBEB" />
    <circle cx="91.8" cy="82.1" r="0.9" fill="#FFFBEB" />

    {/* Nose & warm smile */}
    <path d="M80 84 L78.5 96 Q80.5 98 83 96" fill="none" stroke="#A66A4A" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M72 106 Q80 112 88 106" fill="none" stroke="#9B4E42" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M74 107.5 Q80 110 86 107.5" fill="none" stroke="#F8D8C8" strokeWidth="0.9" strokeOpacity="0.6" strokeLinecap="round" />

    {/* Front hair framing */}
    <path
      d="M52 76 C53 50, 68 38, 84 40 C102 41, 111 58, 109 78 C102 62, 92 54, 78 55 C65 56, 58 64, 52 76 Z"
      fill="url(#mayaHair)"
    />

    {/* Sleek studio headphones */}
    <path
      d="M47 82 C47 47, 62 31, 80 31 C98 31, 113 47, 113 82"
      fill="none"
      stroke="#27272A"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path
      d="M52 49 C60 36, 70 32, 80 32 C92 32, 104 40, 109 53"
      fill="none"
      stroke="#F59E0B"
      strokeOpacity="0.45"
      strokeWidth="1.3"
    />
    <rect x="42" y="72" width="11" height="24" rx="5.5" fill="#18181D" stroke="#F59E0B" strokeOpacity="0.6" strokeWidth="1.2" />
    <rect x="107" y="72" width="11" height="24" rx="5.5" fill="#18181D" stroke="#F59E0B" strokeOpacity="0.6" strokeWidth="1.2" />
  </svg>
);

const StudioPortraitLiam = () => (
  <svg viewBox="0 0 160 210" className="w-full h-full object-cover" aria-hidden="true">
    <defs>
      <linearGradient id="liamBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#161B24" />
        <stop offset="55%" stopColor="#121216" />
        <stop offset="100%" stopColor="#09090B" />
      </linearGradient>
      <radialGradient id="liamGlow" cx="24%" cy="26%" r="54%">
        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.38" />
        <stop offset="58%" stopColor="#10B981" stopOpacity="0.1" />
        <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="liamSkin" cx="55%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#ECC09C" />
        <stop offset="60%" stopColor="#C88A62" />
        <stop offset="100%" stopColor="#8F5738" />
      </radialGradient>
      <linearGradient id="liamJacket" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#2B2B33" />
        <stop offset="100%" stopColor="#101014" />
      </linearGradient>
    </defs>

    <rect width="160" height="210" fill="url(#liamBg)" />
    <rect width="160" height="210" fill="url(#liamGlow)" />
    <circle cx="32" cy="36" r="12" fill="#F59E0B" opacity="0.2" />
    <circle cx="130" cy="48" r="9" fill="#10B981" opacity="0.16" />

    {/* Layered jacket / collar */}
    <path
      d="M18 210 C22 162, 44 142, 80 142 C116 142, 138 162, 142 210 Z"
      fill="url(#liamJacket)"
    />
    <path d="M58 143 L80 178 L102 143" fill="#18181D" stroke="#3F3F46" strokeWidth="1.2" />
    <path d="M62 143 L80 170 L98 143" fill="none" stroke="#F59E0B" strokeOpacity="0.22" strokeWidth="1" />

    {/* Neck + shadow */}
    <path d="M67 122 L67 148 Q80 156 93 148 L93 122 Z" fill="#AF7450" />
    <ellipse cx="80" cy="130" rx="13" ry="6" fill="#7D4C32" opacity="0.45" />

    {/* Hair */}
    <path
      d="M50 74 C49 44, 65 32, 83 32 C102 32, 114 48, 111 76 C109 60, 98 51, 81 51 C64 51, 55 61, 50 74 Z"
      fill="#1A1516"
    />

    {/* Face */}
    <path
      d="M54 78 C54 55, 66 46, 80 46 C94 46, 106 55, 106 78 C106 105, 95 129, 80 131 C65 129, 54 105, 54 78 Z"
      fill="url(#liamSkin)"
    />
    <path
      d="M55 76 C55 98, 63 119, 75 127"
      fill="none"
      stroke="#FBBF24"
      strokeOpacity="0.34"
      strokeWidth="2"
      strokeLinecap="round"
    />

    {/* Textured hair top */}
    <path
      d="M52 72 C53 47, 66 36, 84 36 C99 36, 110 49, 108 68 C100 56, 88 52, 74 55 C63 57, 56 64, 52 72 Z"
      fill="#241D1E"
    />

    {/* Brows & eyes */}
    <path d="M62 74 Q69 71 75 73.5" fill="none" stroke="#1E1715" strokeWidth="2.3" strokeLinecap="round" />
    <path d="M85 73.5 Q91 71 98 74" fill="none" stroke="#1E1715" strokeWidth="2.3" strokeLinecap="round" />
    <ellipse cx="69" cy="83" rx="4" ry="2.6" fill="#FAF5F0" opacity="0.86" />
    <ellipse cx="91" cy="83" rx="4" ry="2.6" fill="#FAF5F0" opacity="0.86" />
    <circle cx="69" cy="83" r="2.5" fill="#211A18" />
    <circle cx="91" cy="83" r="2.5" fill="#211A18" />
    <circle cx="69.8" cy="82.1" r="0.85" fill="#FFFBEB" />
    <circle cx="91.8" cy="82.1" r="0.85" fill="#FFFBEB" />
    <path d="M80 84 L79 97 Q81 99 83.5 97" fill="none" stroke="#9A6141" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M71 107 Q80 113 89 107" fill="none" stroke="#8E4E3E" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

const EqualizerCluster = ({ bars, isPlaying }) => (
  <div className="flex items-center gap-1.5 h-11" aria-hidden="true">
    {bars.map((bar, idx) => (
      <span
        key={idx}
        style={{
          height: `${bar.base}px`,
          "--eq-dur": bar.dur,
          "--eq-delay": bar.delay,
        }}
        className={`w-1 rounded-full bg-gradient-to-t from-amber-600 via-amber-400 to-amber-200 transition-all duration-300 ${
          isPlaying
            ? "eq-bar-active shadow-[0_0_8px_rgba(245,158,11,0.45)]"
            : "opacity-35 scale-y-[0.3]"
        }`}
      />
    ))}
  </div>
);

const AuthShowcasePanel = () => {
  const TOTAL_DURATION = 222; // 3:42
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(84); // 1:24

  const [isMicOn, setIsMicOn] = useState(true);
  const [isCamOn, setIsCamOn] = useState(true);
  const [callEnded, setCallEnded] = useState(false);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      setElapsed((prev) => (prev >= TOTAL_DURATION ? 0 : prev + 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const progressPct = Math.min(100, (elapsed / TOTAL_DURATION) * 100);

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setElapsed(Math.round(ratio * TOTAL_DURATION));
  };

  return (
    <div className="relative w-full max-w-[465px] mx-auto flex flex-col gap-6 py-2">
      {/* Warm Blurred Ambient Backdrop behind Feature Cards */}
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-[40px] pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 45% 28%, rgba(245, 158, 11, 0.16) 0%, transparent 55%), radial-gradient(circle at 60% 78%, rgba(217, 119, 6, 0.14) 0%, transparent 58%)",
          filter: "blur(36px)",
        }}
      />

      {/* TOP CARD — Synced Music Listening */}
      <Motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ y: -4 }}
        className="relative z-10 lg:-translate-x-3 rounded-[6px] obsidian-glass-surface p-5 sm:p-6 transition-shadow duration-300 hover:shadow-[0_32px_64px_-15px_rgba(0,0,0,0.9),0_0_45px_-8px_rgba(245,158,11,0.18)]"
      >
        {/* Header Row */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="size-7 rounded-[4px] bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Headphones className="size-3.5 text-amber-400" />
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-amber-300/95 truncate">
              Synced Music Listening
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#18181D] border border-amber-500/20 text-[11px] font-medium text-zinc-300 whitespace-nowrap shrink-0">
            <span
              className={`size-1.5 rounded-full ${
                isPlaying ? "bg-amber-400 animate-pulse" : "bg-zinc-500"
              }`}
            />
            {isPlaying ? "4 synced" : "Paused"}
          </span>
        </div>

        {/* Miniature Spinning Vinyl + Bilateral Equalizer Waveform Bars */}
        <div className="flex items-center justify-center gap-3 sm:gap-5 py-2 mb-5">
          <EqualizerCluster bars={LEFT_EQ_BARS} isPlaying={isPlaying} />

          {/* Miniature Spinning Vinyl Album Art Disc */}
          <div className="relative shrink-0">
            <div className="absolute -inset-2 rounded-full bg-amber-500/20 blur-md pointer-events-none" />
            <div
              style={{ animationPlayState: isPlaying ? "running" : "paused" }}
              className="relative size-20 sm:size-[88px] rounded-full vinyl-grooves-bg vinyl-spin-mini border border-amber-400/35 shadow-[0_10px_28px_rgba(0,0,0,0.85)] flex items-center justify-center"
            >
              {/* Inner Album Art Label */}
              <div className="size-10 sm:size-11 rounded-full bg-gradient-to-br from-[#FBBF24] via-[#D97706] to-[#451A03] p-[1.5px] flex items-center justify-center shadow-inner">
                <div className="w-full h-full rounded-full bg-[radial-gradient(circle_at_30%_25%,#FBBF24_0%,#B45309_55%,#1C0F06_100%)] flex items-center justify-center relative">
                  <Disc3 className="size-4 text-amber-100/75" />
                  <div className="absolute size-2.5 rounded-full bg-[#09090B] border border-amber-200/50" />
                </div>
              </div>
            </div>
          </div>

          <EqualizerCluster bars={RIGHT_EQ_BARS} isPlaying={isPlaying} />
        </div>

        {/* Track Info + Play/Pause Toggle */}
        <div className="flex items-center justify-between gap-4 mb-3.5">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-[15px] font-bold text-white truncate">
              Midnight Drive • Lo-Fi Room
            </h3>
            <p className="text-xs text-zinc-400 truncate mt-0.5">
              Warm Tape Collective • Lossless Party Sync
            </p>
          </div>

          <Motion.button
            type="button"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-label={isPlaying ? "Pause synced track" : "Play synced track"}
            className="shrink-0 size-10 rounded-full bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-[#09090B] flex items-center justify-center shadow-[0_6px_20px_rgba(245,158,11,0.4)] hover:shadow-[0_8px_24px_rgba(245,158,11,0.55)] cursor-pointer transition-shadow"
          >
            {isPlaying ? (
              <Pause className="size-4 fill-[#09090B]" />
            ) : (
              <Play className="size-4 fill-[#09090B] ml-0.5" />
            )}
          </Motion.button>
        </div>

        {/* Interactive Live Progress Bar */}
        <div className="space-y-1.5">
          <div
            role="slider"
            tabIndex={0}
            aria-label="Track progress"
            aria-valuemin={0}
            aria-valuemax={TOTAL_DURATION}
            aria-valuenow={elapsed}
            onClick={handleSeek}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") setElapsed((p) => Math.min(TOTAL_DURATION, p + 5));
              if (e.key === "ArrowLeft") setElapsed((p) => Math.max(0, p - 5));
            }}
            className="group relative h-2 w-full rounded-full bg-[#18181D] border border-[#27272A] cursor-pointer flex items-center"
          >
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#FBBF24] shadow-[0_0_10px_rgba(245,158,11,0.45)] transition-[width] duration-300 ease-linear relative"
            >
              <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 size-3 rounded-full bg-[#FBBF24] shadow-[0_0_8px_rgba(251,191,36,0.8)] opacity-90 group-hover:scale-125 transition-transform" />
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500 tabular-nums">
            <span>{formatTime(elapsed)}</span>
            <span>{formatTime(TOTAL_DURATION)}</span>
          </div>
        </div>
      </Motion.div>

      {/* BOTTOM CARD — Live Video Chat & Friends */}
      <Motion.div
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ y: -4 }}
        className="relative z-10 lg:translate-x-4 rounded-[6px] obsidian-glass-surface p-5 sm:p-6 transition-shadow duration-300 hover:shadow-[0_32px_64px_-15px_rgba(0,0,0,0.9),0_0_45px_-8px_rgba(245,158,11,0.18)]"
      >
        {/* Header Row */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-amber-300/95 block">
              Live Video Chat &amp; Friends
            </span>
            <p className="text-xs text-zinc-400 mt-0.5">
              Low-latency HD rooms with spatial audio
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-semibold text-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.28)] shrink-0">
            <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_#10B981]" />
            {callEnded ? "Standby" : "Active"}
          </span>
        </div>

        {/* Two Overlapping Vertical Mobile-Style Video Call Preview Frames */}
        <div className="relative flex items-center justify-center py-2 mb-5">
          {/* Left Vertical Mobile Video Frame (Maya) */}
          <Motion.div
            whileHover={{ y: -3, rotate: -4 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            className="relative w-[130px] sm:w-[144px] h-[176px] sm:h-[192px] rounded-[6px] overflow-hidden border border-white/15 shadow-[0_20px_40px_rgba(0,0,0,0.75)] -rotate-3 -mr-4 z-10 bg-[#121216]"
          >
            {callEnded ? (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#141418] text-zinc-400 p-3 text-center">
                <div className="size-10 rounded-full bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-xs font-bold text-amber-300">
                  M
                </div>
                <span className="text-[11px] font-medium">Session paused</span>
              </div>
            ) : (
              <StudioPortraitMaya />
            )}

            <div className="absolute top-2.5 left-2.5 px-1.5 py-0.5 rounded-md bg-black/55 backdrop-blur-md border border-white/10 text-[9px] font-bold tracking-wider text-amber-300">
              HD 1080p
            </div>

            <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/90 via-black/45 to-transparent flex items-center justify-between">
              <span className="text-[11px] font-semibold text-white">Maya</span>
              <span className="flex items-center gap-0.5">
                <span className="w-0.5 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="w-0.5 h-3 rounded-full bg-emerald-400 animate-pulse" />
                <span className="w-0.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </span>
            </div>
          </Motion.div>

          {/* Right Vertical Mobile Video Frame (Liam / You) */}
          <Motion.div
            whileHover={{ y: -3, rotate: 4 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            className="relative w-[130px] sm:w-[144px] h-[176px] sm:h-[192px] rounded-[6px] overflow-hidden border border-amber-500/35 shadow-[0_24px_48px_rgba(0,0,0,0.85)] rotate-3 translate-y-2 z-20 bg-[#121216]"
          >
            {callEnded || !isCamOn ? (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#16161B] text-zinc-400 p-3 text-center">
                <div className="size-11 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                  <VideoOff className="size-4 text-amber-400" />
                </div>
                <span className="text-[11px] font-medium text-zinc-300">
                  {callEnded ? "Tap phone to rejoin" : "Camera muted"}
                </span>
              </div>
            ) : (
              <StudioPortraitLiam />
            )}

            <div className="absolute top-2.5 right-2.5 size-6 rounded-full bg-black/55 backdrop-blur-md border border-white/10 flex items-center justify-center">
              {isMicOn && !callEnded ? (
                <Mic className="size-3 text-emerald-400" />
              ) : (
                <MicOff className="size-3 text-red-400" />
              )}
            </div>

            <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/90 via-black/45 to-transparent flex items-center justify-between">
              <span className="text-[11px] font-semibold text-white">Liam</span>
              <span className="text-[10px] font-medium text-amber-300/90">
                {isMicOn && !callEnded ? "Vibing" : "Muted"}
              </span>
            </div>
          </Motion.div>
        </div>

        {/* Live Control Pills + Nearby Friends Badge */}
        <div className="flex flex-col items-center gap-3 pt-1">
          {/* Mic / Camera / End-Call Control Pills */}
          <div className="flex items-center justify-center flex-wrap gap-2 px-3 py-1.5 rounded-full bg-[#18181D]/90 border border-[#27272A]">
            <button
              type="button"
              onClick={() => setIsMicOn((prev) => !prev)}
              aria-label={isMicOn ? "Mute microphone" : "Unmute microphone"}
              className={`h-8 px-3 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                isMicOn && !callEnded
                  ? "bg-[#121216] border-[#27272A] text-zinc-200 hover:border-amber-500/40"
                  : "bg-amber-500/15 border-amber-500/40 text-amber-300"
              }`}
            >
              {isMicOn && !callEnded ? <Mic className="size-3.5" /> : <MicOff className="size-3.5" />}
              <span>{isMicOn && !callEnded ? "Mic" : "Muted"}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCamOn((prev) => !prev)}
              aria-label={isCamOn ? "Turn off camera" : "Turn on camera"}
              className={`h-8 px-3 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                isCamOn && !callEnded
                  ? "bg-[#121216] border-[#27272A] text-zinc-200 hover:border-amber-500/40"
                  : "bg-amber-500/15 border-amber-500/40 text-amber-300"
              }`}
            >
              {isCamOn && !callEnded ? <Video className="size-3.5" /> : <VideoOff className="size-3.5" />}
              <span>Cam</span>
            </button>

            <button
              type="button"
              onClick={() => setCallEnded((prev) => !prev)}
              aria-label={callEnded ? "Rejoin call" : "End call"}
              className={`h-8 px-3 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                callEnded
                  ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30"
                  : "bg-red-500/15 border-red-500/35 text-red-400 hover:bg-red-500/25"
              }`}
            >
              <PhoneOff className="size-3.5" />
              <span>{callEnded ? "Rejoin" : "End"}</span>
            </button>
          </div>

          {/* Subtle "3 new friends vibing nearby" Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#18181D]/90 border border-amber-500/20 max-w-full">
            <div className="flex -space-x-1.5 shrink-0" aria-hidden="true">
              <span className="size-4 rounded-full bg-gradient-to-br from-amber-400 to-amber-700 ring-1 ring-[#09090B]" />
              <span className="size-4 rounded-full bg-gradient-to-br from-emerald-400 to-teal-700 ring-1 ring-[#09090B]" />
              <span className="size-4 rounded-full bg-gradient-to-br from-orange-300 to-amber-600 ring-1 ring-[#09090B]" />
            </div>
            <span className="text-[11px] font-medium text-zinc-300 flex items-center gap-1">
              <Sparkles className="size-3 text-amber-400 shrink-0" />
              <span>3 new friends vibing nearby</span>
            </span>
          </div>
        </div>
      </Motion.div>
    </div>
  );
};

export default AuthShowcasePanel;
