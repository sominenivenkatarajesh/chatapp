import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { Disc3 } from "lucide-react";
import AuthShowcasePanel from "./AuthShowcasePanel";

const VinylRecordHero = () => {
  return (
    <div
      aria-hidden="true"
      className="hidden sm:flex items-center justify-center pointer-events-none select-none absolute top-1/2 -translate-y-1/2 -right-24 md:-right-28 lg:-right-32 xl:-right-36 z-0"
    >
      {/* Subtle warm ambient rim glow behind the vinyl */}
      <div className="absolute inset-2 rounded-full bg-amber-500/20 blur-2xl" />

      {/* Outer rim-light ring */}
      <div className="relative size-[280px] md:size-[320px] lg:size-[340px] xl:size-[372px] rounded-full p-[2px] bg-gradient-to-br from-amber-300/55 via-amber-500/15 to-amber-600/45 shadow-[0_0_65px_rgba(245,158,11,0.22)]">
        {/* Rotating vinyl disc */}
        <div className="relative w-full h-full rounded-full vinyl-grooves-bg vinyl-spin-slow overflow-hidden flex items-center justify-center">
          {/* Concentric etched groove rings & subtle golden sheen markers so rotation reads clearly */}
          <svg
            viewBox="0 0 200 200"
            className="absolute inset-0 w-full h-full opacity-80"
          >
            <defs>
              <linearGradient id="vinylGrooveHighlight" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.48" />
                <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.38" />
              </linearGradient>
            </defs>
            <circle cx="100" cy="100" r="96" fill="none" stroke="url(#vinylGrooveHighlight)" strokeWidth="0.7" />
            <circle cx="100" cy="100" r="91" fill="none" stroke="rgba(251,191,36,0.16)" strokeWidth="0.45" />
            <circle cx="100" cy="100" r="86" fill="none" stroke="rgba(245,158,11,0.18)" strokeWidth="0.45" strokeDasharray="54 14 26 10" />
            <circle cx="100" cy="100" r="79" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.45" />
            <circle cx="100" cy="100" r="72" fill="none" stroke="rgba(245,158,11,0.2)" strokeWidth="0.6" strokeDasharray="72 18 34 16" />
            <circle cx="100" cy="100" r="64" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="0.4" />
            <circle cx="100" cy="100" r="56" fill="none" stroke="rgba(245,158,11,0.18)" strokeWidth="0.5" strokeDasharray="38 12" />
            <circle cx="100" cy="100" r="48" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.4" />
            <circle cx="100" cy="100" r="40" fill="none" stroke="rgba(251,191,36,0.28)" strokeWidth="0.8" />
          </svg>

          {/* Center brushed dark-gold vinyl label */}
          <div className="relative size-[104px] xl:size-[118px] rounded-full bg-gradient-to-br from-[#FBBF24] via-[#D97706] to-[#78350F] p-[2px] shadow-[0_0_25px_rgba(245,158,11,0.3)] flex items-center justify-center">
            <div className="w-full h-full rounded-full bg-[radial-gradient(circle_at_35%_30%,#F59E0B_0%,#92400E_52%,#271506_100%)] flex flex-col items-center justify-center relative border border-amber-200/20">
              <span className="text-[7px] font-extrabold uppercase tracking-[0.26em] text-amber-950/90 -mt-3">
                Chatly
              </span>
              <span className="text-[6px] font-bold uppercase tracking-[0.18em] text-amber-100/75 mt-5">
                33⅓ RPM • Hi-Fi
              </span>
              {/* Center spindle hole */}
              <div className="absolute size-4 rounded-full bg-[#09090B] border border-amber-300/45 shadow-inner" />
            </div>
          </div>
        </div>

        {/* Stationary studio specular reflection overlay */}
        <div className="absolute inset-0 rounded-full vinyl-specular-sheen pointer-events-none mix-blend-screen" />
      </div>
    </div>
  );
};

const WarmObsidianShell = ({
  activeTab = "login",
  subtitle,
  children,
}) => {
  return (
    <div className="obsidian-auth-root relative h-full w-full overflow-y-auto overflow-x-hidden bg-[#09090B] text-white selection:bg-amber-500/30 selection:text-amber-100">
      {/* Atmospheric Background Layer */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        {/* Subtle radial warm amber glow (12% opacity) behind center-left */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle 620px at 28% 48%, rgba(245, 158, 11, 0.12) 0%, rgba(217, 119, 6, 0.04) 45%, transparent 74%)",
          }}
        />
        {/* Secondary warm ambient wash behind right showcase */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle 500px at 78% 52%, rgba(245, 158, 11, 0.08) 0%, rgba(180, 83, 9, 0.03) 48%, transparent 72%)",
          }}
        />

        {/* Soft floating golden bokeh light orbs */}
        <div
          className="bokeh-orb-a absolute top-[12%] left-[10%] size-56 rounded-full blur-[65px]"
          style={{ background: "radial-gradient(circle, rgba(251,191,36,0.16) 0%, transparent 70%)" }}
        />
        <div
          className="bokeh-orb-b absolute bottom-[14%] left-[38%] size-72 rounded-full blur-[80px]"
          style={{ background: "radial-gradient(circle, rgba(245,158,11,0.14) 0%, transparent 70%)" }}
        />
        <div
          className="bokeh-orb-c absolute top-[22%] right-[14%] size-64 rounded-full blur-[72px]"
          style={{ background: "radial-gradient(circle, rgba(217,119,6,0.13) 0%, transparent 70%)" }}
        />

        {/* Crisp golden bokeh orbs */}
        <div className="bokeh-orb-b absolute top-[14%] left-[22%] size-7 rounded-full bg-amber-300/25 blur-[5px]" />
        <div className="bokeh-orb-a absolute top-[66%] left-[12%] size-12 rounded-full bg-amber-400/20 blur-[10px]" />
        <div className="bokeh-orb-c absolute top-[28%] right-[26%] size-5 rounded-full bg-amber-200/30 blur-[3px]" />
        <div className="bokeh-orb-a absolute bottom-[20%] right-[14%] size-14 rounded-full bg-amber-500/20 blur-[12px]" />
        <div className="bokeh-orb-b absolute top-[80%] left-[48%] size-8 rounded-full bg-amber-300/22 blur-[6px]" />
        <div className="bokeh-orb-c absolute top-[48%] left-[52%] size-4 rounded-full bg-amber-200/25 blur-[2px]" />
      </div>

      {/* Main Centered 1280px Split-Screen Container */}
      <div className="relative z-10 min-h-full w-full max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12 flex items-center">
        <div className="w-full min-w-0 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-12 xl:gap-20 items-center">
          {/* LEFT PANEL — Auth Card + Peeking Vinyl Hero */}
          <div className="relative min-w-0 flex justify-center lg:justify-start items-center w-full">
            <div className="relative w-full min-w-0 max-w-[445px] lg:ml-4 xl:ml-6">
              {/* Signature Hero Element: Rotating Dark-Gold Vinyl behind right edge */}
              <VinylRecordHero />

              {/* Frosted Obsidian Glass Authentication Card */}
              <Motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-full rounded-[6px] obsidian-glass-surface p-6 sm:p-8"
              >
                {/* Brand Mark Header */}
                <Motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-start gap-2 mb-6"
                >
                  <div className="flex items-center justify-between w-full">
                    <Link to="/login" className="inline-flex items-center gap-2.5 group">
                      <div className="size-9 rounded-[5px] bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.18)] group-hover:scale-105 transition-transform duration-300">
                        <Disc3 className="size-5 text-amber-400" />
                      </div>
                      <span className="text-2xl sm:text-[26px] font-extrabold tracking-tight leading-none">
                        <span className="bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] bg-clip-text text-transparent">
                          Chat
                        </span>
                        <span className="text-white">ly</span>
                      </span>
                    </Link>

                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300">
                      <span className="size-1.5 rounded-full bg-amber-400 animate-pulse" />
                      Live Lounge
                    </span>
                  </div>

                  {subtitle && (
                    <p className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed pt-1">
                      {subtitle}
                    </p>
                  )}
                </Motion.div>

                {/* Sleek Underlined Tab Switcher */}
                <div className="grid grid-cols-2 border-b border-white/10 mb-6">
                  <Link
                    to="/login"
                    className={`relative pb-3 text-center text-sm font-semibold transition-colors duration-200 ${
                      activeTab === "login"
                        ? "text-white"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    Sign In
                    {activeTab === "login" && (
                      <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] shadow-[0_0_12px_rgba(245,158,11,0.65)]" />
                    )}
                  </Link>

                  <Link
                    to="/signup"
                    className={`relative pb-3 text-center text-sm font-semibold transition-colors duration-200 ${
                      activeTab === "signup"
                        ? "text-white"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    Sign Up
                    {activeTab === "signup" && (
                      <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] shadow-[0_0_12px_rgba(245,158,11,0.65)]" />
                    )}
                  </Link>
                </div>

                {/* Form Content */}
                {children}
              </Motion.div>
            </div>
          </div>

          {/* RIGHT PANEL — Interactive Feature Showcase Cards */}
          <div className="relative min-w-0 flex justify-center items-center w-full lg:pl-4">
            <AuthShowcasePanel />
          </div>
        </div>
      </div>
    </div>
  );
};

export default WarmObsidianShell;
