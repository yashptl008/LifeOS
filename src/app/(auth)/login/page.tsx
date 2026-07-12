"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Zap, Mail, Lock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface LoginFormValues {
  email: string;
  password: string;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>();

  const isLoading = isPending || isSubmitting;

  const handleGoogleSignIn = () => {
    startTransition(async () => {
      try {
        await signIn("google", { callbackUrl: "/dashboard" });
      } catch {
        toast.error("Failed to sign in with Google");
      }
    });
  };

  const onSubmit = (data: LoginFormValues) => {
    startTransition(async () => {
      try {
        const result = await signIn("credentials", {
          email: data.email,
          password: data.password,
          redirect: false,
        });

        if (result?.error) {
          toast.error("Invalid email or password");
          return;
        }

        router.push("/dashboard");
        router.refresh();
      } catch {
        toast.error("Something went wrong. Please try again.");
      }
    });
  };

  return (
    <div className="bg-surface border border-surface-border rounded-2xl p-8 shadow-2xl shadow-black/40">
      {/* Logo */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center mb-4 shadow-lg shadow-brand-500/30">
          <Zap className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white">Welcome Back</h1>
        <p className="text-[#a1a1a1] text-sm mt-1">Sign in to your LifeOS</p>
      </div>

      {/* Google Sign In */}
      <button
        id="btn-google-signin"
        type="button"
        onClick={handleGoogleSignIn}
        disabled={isLoading}
        className={cn(
          "w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl",
          "border border-surface-border bg-dark-200 text-white font-medium",
          "hover:bg-dark-100 hover:border-brand-500/50 transition-all duration-200",
          "disabled:opacity-50 disabled:cursor-not-allowed"
        )}
      >
        <GoogleIcon />
        <span>Continue with Google</span>
      </button>

      {/* Divider */}
      <div className="flex items-center gap-3 my-6">
        <div className="flex-1 h-px bg-surface-border" />
        <span className="text-[#a1a1a1] text-xs font-medium uppercase tracking-wider">
          or continue with email
        </span>
        <div className="flex-1 h-px bg-surface-border" />
      </div>

      {/* Email/Password Form */}
      <form id="form-login" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email */}
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="text-sm font-medium text-[#a1a1a1]">
            Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a1a1a1]" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register("email", {
                required: "Email is required",
                pattern: { value: /\S+@\S+\.\S+/, message: "Invalid email" },
              })}
              className={cn(
                "w-full pl-10 pr-4 py-3 rounded-xl text-white placeholder-[#666]",
                "bg-dark-200 border border-surface-border",
                "focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500",
                "transition-all duration-200",
                errors.email && "border-red-500 focus:ring-red-500/50 focus:border-red-500"
              )}
            />
          </div>
          {errors.email && (
            <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label htmlFor="login-password" className="text-sm font-medium text-[#a1a1a1]">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a1a1a1]" />
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              {...register("password", { required: "Password is required" })}
              className={cn(
                "w-full pl-10 pr-4 py-3 rounded-xl text-white placeholder-[#666]",
                "bg-dark-200 border border-surface-border",
                "focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500",
                "transition-all duration-200",
                errors.password && "border-red-500 focus:ring-red-500/50 focus:border-red-500"
              )}
            />
          </div>
          {errors.password && (
            <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>
          )}
        </div>

        {/* Submit */}
        <button
          id="btn-login-submit"
          type="submit"
          disabled={isLoading}
          className={cn(
            "btn-brand w-full flex items-center justify-center gap-2 py-3",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Signing in…</span>
            </>
          ) : (
            <span>Sign In</span>
          )}
        </button>
      </form>

      {/* Sign Up Link */}
      <p className="text-center text-[#a1a1a1] text-sm mt-6">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="text-brand-400 hover:text-brand-300 font-medium transition-colors"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
