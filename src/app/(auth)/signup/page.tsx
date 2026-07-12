"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Zap, User, Mail, Lock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface SignupFormValues {
  name: string;
  email: string;
  password: string;
}

export default function SignupPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>();

  const isLoading = isPending || isSubmitting;

  const onSubmit = (data: SignupFormValues) => {
    startTransition(async () => {
      try {
        // 1. Register user
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        const json = (await res.json()) as { error?: string; success?: boolean };

        if (!res.ok) {
          toast.error(json.error ?? "Registration failed");
          return;
        }

        // 2. Sign in with credentials
        const result = await signIn("credentials", {
          email: data.email,
          password: data.password,
          redirect: false,
        });

        if (result?.error) {
          toast.error("Account created but sign-in failed. Please log in.");
          router.push("/login");
          return;
        }

        toast.success("Welcome to LifeOS! 🚀");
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
        <h1 className="text-2xl font-bold text-white">Create Account</h1>
        <p className="text-[#a1a1a1] text-sm mt-1">Start your LifeOS journey today</p>
      </div>

      {/* Form */}
      <form id="form-signup" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Name */}
        <div className="space-y-1.5">
          <label htmlFor="signup-name" className="text-sm font-medium text-[#a1a1a1]">
            Full Name
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a1a1a1]" />
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              placeholder="Alex Johnson"
              {...register("name", {
                required: "Name is required",
                minLength: { value: 1, message: "Name cannot be empty" },
                maxLength: { value: 100, message: "Name too long" },
              })}
              className={cn(
                "w-full pl-10 pr-4 py-3 rounded-xl text-white placeholder-[#666]",
                "bg-dark-200 border border-surface-border",
                "focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500",
                "transition-all duration-200",
                errors.name && "border-red-500 focus:ring-red-500/50 focus:border-red-500"
              )}
            />
          </div>
          {errors.name && (
            <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label htmlFor="signup-email" className="text-sm font-medium text-[#a1a1a1]">
            Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a1a1a1]" />
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register("email", {
                required: "Email is required",
                pattern: { value: /\S+@\S+\.\S+/, message: "Invalid email address" },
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
          <label htmlFor="signup-password" className="text-sm font-medium text-[#a1a1a1]">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a1a1a1]" />
            <input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              placeholder="Min. 8 characters"
              {...register("password", {
                required: "Password is required",
                minLength: { value: 8, message: "Password must be at least 8 characters" },
              })}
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
          id="btn-signup-submit"
          type="submit"
          disabled={isLoading}
          className={cn(
            "btn-brand w-full flex items-center justify-center gap-2 py-3 mt-2",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Creating account…</span>
            </>
          ) : (
            <span>Create Account</span>
          )}
        </button>
      </form>

      {/* Terms notice */}
      <p className="text-center text-[#a1a1a1] text-xs mt-4 leading-relaxed">
        By creating an account you agree to our{" "}
        <span className="text-brand-400">Terms of Service</span> and{" "}
        <span className="text-brand-400">Privacy Policy</span>.
      </p>

      {/* Login Link */}
      <p className="text-center text-[#a1a1a1] text-sm mt-4">
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-brand-400 hover:text-brand-300 font-medium transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
