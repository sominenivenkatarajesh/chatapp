import { ChevronDown } from "lucide-react";
import { motion as Motion } from "framer-motion";
import toast from "react-hot-toast";

export const AuthInput = ({
  label,
  labelRight,
  icon: Icon,
  rightSlot,
  className = "",
  inputClassName = "",
  ...props
}) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {(label || labelRight) && (
        <div className="flex items-center justify-between gap-2 px-0.5">
          {label && (
            <label className="text-[11px] font-semibold uppercase tracking-[0.11em] text-zinc-400">
              {label}
            </label>
          )}
          {labelRight}
        </div>
      )}

      <div className="relative group flex items-center rounded-[5px] obsidian-input">
        {Icon && (
          <Icon className="absolute left-3.5 size-[18px] text-zinc-500 transition-colors duration-200 pointer-events-none group-focus-within:text-amber-400 z-10" />
        )}
        <input
          {...props}
          className={`w-full bg-transparent text-sm font-medium text-white placeholder:text-zinc-500 py-3 ${
            Icon ? "pl-11" : "pl-4"
          } ${rightSlot ? "pr-11" : "pr-4"} rounded-[5px] focus:outline-none ${inputClassName}`}
        />
        {rightSlot && (
          <div className="absolute right-3 flex items-center z-10">
            {rightSlot}
          </div>
        )}
      </div>
    </div>
  );
};

export const AuthSelect = ({
  label,
  icon: Icon,
  children,
  className = "",
  ...props
}) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <div className="flex items-center justify-between px-0.5">
          <label className="text-[11px] font-semibold uppercase tracking-[0.11em] text-zinc-400">
            {label}
          </label>
        </div>
      )}
      <div className="relative group flex items-center rounded-[5px] obsidian-input">
        {Icon && (
          <Icon className="absolute left-3.5 size-[18px] text-zinc-500 transition-colors duration-200 pointer-events-none group-focus-within:text-amber-400 z-10" />
        )}
        <select
          {...props}
          className={`w-full appearance-none bg-transparent text-sm font-medium py-3 ${
            Icon ? "pl-11" : "pl-4"
          } pr-9 rounded-[5px] focus:outline-none cursor-pointer ${
            props.value ? "text-white" : "text-zinc-500"
          }`}
        >
          {children}
        </select>
        <ChevronDown className="absolute right-3.5 size-4 text-zinc-500 pointer-events-none group-focus-within:text-amber-400 transition-colors" />
      </div>
    </div>
  );
};

const evaluatePasswordStrength = (password) => {
  if (!password) return { level: 0, label: "" };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (/[A-Z]/.test(password) && /[a-z0-9]/.test(password)) score += 1;
  if (password.length >= 10 || (/[^A-Za-z0-9]/.test(password) && password.length >= 8)) {
    score += 1;
  }
  const level = Math.max(1, Math.min(3, score));
  const labels = {
    1: "Weak",
    2: "Warm",
    3: "Strong",
  };
  return { level, label: labels[level] };
};

export const PasswordStrengthMeter = ({ password }) => {
  const { level, label } = evaluatePasswordStrength(password);

  const barColors = [
    "bg-amber-700 shadow-[0_0_8px_rgba(217,119,6,0.45)]",
    "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]",
    "bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.65)]",
  ];

  return (
    <div className="pt-1.5 space-y-1.5">
      <div className="grid grid-cols-3 gap-1.5">
        {[1, 2, 3].map((step) => {
          const isActive = level >= step;
          return (
            <div
              key={step}
              className="h-1.5 rounded-full bg-[#27272A] overflow-hidden"
            >
              <Motion.div
                initial={false}
                animate={{
                  width: isActive ? "100%" : "0%",
                  opacity: isActive ? 1 : 0.2,
                }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className={`h-full rounded-full ${isActive ? barColors[level - 1] : "bg-transparent"}`}
              />
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between text-[11px] px-0.5">
        <span className="text-zinc-500">Min. 6 characters</span>
        {password ? (
          <span className="font-semibold text-amber-400">{label} password</span>
        ) : (
          <span className="text-zinc-600">Strength</span>
        )}
      </div>
    </div>
  );
};

export const PrimaryAuthButton = ({
  children,
  disabled,
  type = "submit",
  className = "",
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled}
      {...props}
      className={`obsidian-cta-btn relative w-full h-12 rounded-full flex items-center justify-center gap-2 text-sm tracking-wide cursor-pointer overflow-hidden ${className}`}
    >
      {children}
    </button>
  );
};

export const SocialAuthDivider = () => {
  const handleSocialClick = (provider) => {
    toast(`${provider} quick sign-in isn't enabled yet — use your Chatly credentials above.`, {
      icon: "✨",
    });
  };

  return (
    <div className="space-y-3.5 pt-1">
      <div className="relative flex items-center">
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#27272A] to-[#27272A]" />
        <span className="px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-500">
          Or continue with
        </span>
        <div className="flex-1 h-px bg-gradient-to-l from-transparent via-[#27272A] to-[#27272A]" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Motion.button
          type="button"
          whileHover={{ y: -1.5 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleSocialClick("Google")}
          aria-label="Continue with Google"
          className="h-11 rounded-[5px] bg-[#18181D]/90 border border-[#27272A] hover:border-amber-500/35 hover:bg-amber-500/[0.06] flex items-center justify-center gap-2.5 text-xs font-semibold text-zinc-300 hover:text-white transition-all cursor-pointer"
        >
          <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
            />
            <path
              fill="#4285F4"
              d="M20.9 10.6H12v3.9h5.4c-.5 1.8-2.1 3.4-5.4 3.4-3.3 0-6-2.7-6-6h-3.5c0 5.2 4.3 9.5 9.5 9.5 5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.5z"
              opacity="0.2"
            />
          </svg>
          <span>Google</span>
        </Motion.button>

        <Motion.button
          type="button"
          whileHover={{ y: -1.5 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleSocialClick("Spotify")}
          aria-label="Continue with Spotify"
          className="h-11 rounded-[5px] bg-[#18181D]/90 border border-[#27272A] hover:border-amber-500/35 hover:bg-amber-500/[0.06] flex items-center justify-center gap-2.5 text-xs font-semibold text-zinc-300 hover:text-white transition-all cursor-pointer"
        >
          <svg className="size-4 text-[#1DB954]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.59 14.42c-.18.3-.56.39-.86.21-2.36-1.44-5.33-1.77-8.83-.97-.34.08-.68-.13-.76-.47-.08-.34.13-.68.47-.76 3.83-.87 7.12-.5 9.77 1.12.3.19.39.57.21.87zm1.22-2.73c-.23.37-.71.49-1.08.26-2.7-1.66-6.82-2.14-10.02-1.17-.42.13-.86-.11-.99-.52-.13-.42.11-.86.52-.99 3.65-1.11 8.18-.57 11.31 1.35.37.22.49.71.26 1.07zm.11-2.84c-3.24-1.92-8.58-2.1-11.67-1.16-.5.15-1.02-.13-1.17-.63-.15-.5.13-1.02.63-1.17 3.55-1.08 9.45-.87 13.17 1.34.45.27.6.85.33 1.3-.27.44-.85.59-1.29.32z" />
          </svg>
          <span>Spotify</span>
        </Motion.button>
      </div>
    </div>
  );
};
