import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import {
  AtSign,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  Sparkles,
  User,
} from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { motion as Motion } from "framer-motion";
import WarmObsidianShell from "../components/auth/WarmObsidianShell";
import {
  AuthInput,
  AuthSelect,
  PasswordStrengthMeter,
  PrimaryAuthButton,
  SocialAuthDivider,
} from "../components/auth/AuthFormElements";

const VIBE_TAGS = [
  "Lo-Fi Chill",
  "Late Night Talks",
  "Watch Party",
  "Gaming",
];

const SignUpPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [selectedVibes, setSelectedVibes] = useState(["Lo-Fi Chill"]);
  const [formData, setFormData] = useState({
    username: "",
    phoneNumber: "",
    gender: "",
    email: "",
    password: "",
  });

  const { signup, isSigningUp } = useAuthStore();

  const trimmedUsername = formData.username.trim();
  const isUsernameAvailableLook =
    trimmedUsername.length >= 3 && /^[a-zA-Z0-9_.-]+$/.test(trimmedUsername);

  const toggleVibeTag = (tag) => {
    setSelectedVibes((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const validateForm = () => {
    if (!formData.username.trim()) return toast.error("Username is required");
    if (!formData.phoneNumber.trim()) return toast.error("Phone number is required");
    if (!formData.gender) return toast.error("Gender is required");
    if (!formData.email.trim()) return toast.error("Email is required");
    if (!/\S+@\S+\.\S+/.test(formData.email)) return toast.error("Invalid email format");
    if (!formData.password) return toast.error("Password is required");
    if (formData.password.length < 6) return toast.error("Password must be at least 6 characters");

    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const success = validateForm();

    if (success === true) signup(formData);
  };

  return (
    <WarmObsidianShell
      activeTab="signup"
      subtitle="Create your profile to chat, spin synced tracks, and meet friends nearby."
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Full Name & Username */}
        <Motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <AuthInput
            label="Full Name"
            icon={User}
            type="text"
            placeholder="Alex Rivera"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoComplete="name"
          />

          <AuthInput
            label="Username"
            icon={AtSign}
            type="text"
            placeholder="johndoe"
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            autoComplete="username"
            required
            labelRight={
              trimmedUsername.length > 0 ? (
                isUsernameAvailableLook ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
                    <Check className="size-3" />
                    @available
                  </span>
                ) : (
                  <span className="text-[10px] font-medium text-amber-400/90">
                    min 3 chars
                  </span>
                )
              ) : (
                <span className="text-[10px] font-medium text-zinc-500">@available</span>
              )
            }
          />
        </Motion.div>

        {/* Phone Number & Gender (required by existing auth API) */}
        <Motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <AuthInput
            label="Phone Number"
            icon={Phone}
            type="text"
            placeholder="+1234567890"
            value={formData.phoneNumber}
            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
            autoComplete="tel"
            required
          />

          <AuthSelect
            label="Gender"
            icon={User}
            value={formData.gender}
            onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
            required
          >
            <option value="" disabled className="bg-[#18181D] text-zinc-500">
              Select gender
            </option>
            <option value="male" className="bg-[#18181D] text-white">
              Male
            </option>
            <option value="female" className="bg-[#18181D] text-white">
              Female
            </option>
            <option value="other" className="bg-[#18181D] text-white">
              Other
            </option>
            <option value="prefer_not_to_say" className="bg-[#18181D] text-white">
              Prefer not to say
            </option>
          </AuthSelect>
        </Motion.div>

        {/* Email */}
        <Motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
        >
          <AuthInput
            label="Email"
            icon={Mail}
            type="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            autoComplete="email"
            required
          />
        </Motion.div>

        {/* Password + 3-bar strength indicator */}
        <Motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <AuthInput
            label="Password"
            icon={Lock}
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            autoComplete="new-password"
            required
            rightSlot={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="text-zinc-500 hover:text-amber-400 transition-colors cursor-pointer p-1"
              >
                {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
              </button>
            }
          />
          <PasswordStrengthMeter password={formData.password} />
        </Motion.div>

        {/* Optional Quick-Select Vibe Tags */}
        <Motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-2 pt-0.5"
        >
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-zinc-400 flex items-center gap-1.5">
              <Sparkles className="size-3 text-amber-400" />
              Vibe Tags
            </span>
            <span className="text-[10px] font-medium text-zinc-500">Optional</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {VIBE_TAGS.map((tag) => {
              const isSelected = selectedVibes.includes(tag);
              return (
                <Motion.button
                  key={tag}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => toggleVibeTag(tag)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${isSelected
                    ? "bg-amber-500/15 border-amber-500/45 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.18)]"
                    : "bg-[#18181D] border-[#27272A] text-zinc-400 hover:text-zinc-200 hover:border-zinc-600"
                    }`}
                >
                  {tag}
                </Motion.button>
              );
            })}
          </div>
        </Motion.div>

        {/* Submit CTA */}
        <Motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="pt-1.5"
        >
          <PrimaryAuthButton type="submit" disabled={isSigningUp}>
            {isSigningUp ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <span>Create Account</span>
            )}
          </PrimaryAuthButton>
        </Motion.div>
      </form>

      <Motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
        className="mt-4 space-y-4"
      >
        <SocialAuthDivider />

        <p className="text-center text-xs sm:text-sm text-zinc-400">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-amber-400 hover:text-amber-300 transition-colors"
          >
            Sign in
          </Link>
        </p>
      </Motion.div>
    </WarmObsidianShell>
  );
};

export default SignUpPage;
