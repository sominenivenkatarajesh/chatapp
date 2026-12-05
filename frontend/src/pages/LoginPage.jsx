import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Loader2, Lock, User } from "lucide-react";
import { motion as Motion } from "framer-motion";
import WarmObsidianShell from "../components/auth/WarmObsidianShell";
import {
  AuthInput,
  PrimaryAuthButton,
  SocialAuthDivider,
} from "../components/auth/AuthFormElements";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const { login, isLoggingIn } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    login(formData);
  };

  return (
    <WarmObsidianShell
      activeTab="login"
      subtitle="Step back into live chats, HD video rooms, and synced vinyl listening."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <AuthInput
            label="Username or Email"
            icon={User}
            type="text"
            placeholder="johndoe or you@example.com"
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            autoComplete="username"
            required
          />
        </Motion.div>

        <Motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-2"
        >
          <AuthInput
            label="Password"
            icon={Lock}
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            autoComplete="current-password"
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

          <div className="flex justify-end px-0.5">
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
            >
              Forgot Password?
            </Link>
          </div>
        </Motion.div>

        <Motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="pt-1"
        >
          <PrimaryAuthButton type="submit" disabled={isLoggingIn}>
            {isLoggingIn ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </PrimaryAuthButton>
        </Motion.div>
      </form>

      <Motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="mt-5 space-y-5"
      >
        <SocialAuthDivider />

        <p className="text-center text-xs sm:text-sm text-zinc-400">
          Don&apos;t have an account?{" "}
          <Link
            to="/signup"
            className="font-semibold text-amber-400 hover:text-amber-300 transition-colors"
          >
            Create account
          </Link>
        </p>
      </Motion.div>
    </WarmObsidianShell>
  );
};

export default LoginPage;
