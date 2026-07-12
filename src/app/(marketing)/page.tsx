import Link from "next/link";
import {
  Zap,
  Target,
  CheckSquare,
  Sparkles,
  User2,
  TrendingUp,
  ArrowRight,
  Star,
  Shield,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "LifeOS — Build Your Personal Life Operating System",
};

const features = [
  {
    icon: <User2 className="w-6 h-6 text-brand-400" />,
    title: "Identity-Based System",
    description:
      "Define who you want to become. Every action reinforces your future self's identity — the proven framework from Atomic Habits.",
    color: "brand",
  },
  {
    icon: <Target className="w-6 h-6 text-blue-400" />,
    title: "Clear, Actionable Goals",
    description:
      "Set long-term and short-term goals linked to your life areas. Track progress visually with beautiful progress bars.",
    color: "blue",
  },
  {
    icon: <CheckSquare className="w-6 h-6 text-green-400" />,
    title: "Habit Tracking That Works",
    description:
      "Daily habit checklists, streak tracking, and a 7-day heatmap. Build consistency through small, daily wins.",
    color: "green",
  },
  {
    icon: <Sparkles className="w-6 h-6 text-purple-400" />,
    title: "XP-Based Skill Growth",
    description:
      "Earn XP with every completed habit and goal. Level up your skills and life areas in an RPG-style progression system.",
    color: "purple",
  },
];

const testimonials = [
  {
    name: "Arjun Sharma",
    role: "Software Engineer, Bangalore",
    quote:
      "LifeOS transformed my productivity. The XP system makes building habits addictive in the best way possible.",
    rating: 5,
  },
  {
    name: "Priya Mehta",
    role: "Product Manager, Mumbai",
    quote:
      "Finally an app that ties my identity to my habits. I've been consistent for 3 months — longest streak ever!",
    rating: 5,
  },
  {
    name: "Rahul Verma",
    role: "Student, Delhi",
    quote:
      "The gamification is genius. Leveling up my 'Focus & Deep Work' skill feels as satisfying as any video game.",
    rating: 5,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      {/* Nav */}
      <nav className="border-b border-[#1f1f1f] sticky top-0 bg-[#0f0f0f]/90 backdrop-blur-xl z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-brand flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-xl">LifeOS</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/pricing"
              className="text-[#a1a1a1] hover:text-white transition-colors text-sm font-medium"
            >
              Pricing
            </Link>
            <Link
              href="/login"
              className="text-[#a1a1a1] hover:text-white transition-colors text-sm font-medium"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="btn-brand text-sm"
            >
              Start Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand-500/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center relative">
          <div className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/20 rounded-full px-4 py-1.5 text-brand-300 text-sm font-medium mb-8">
            <Zap className="w-3.5 h-3.5" />
            Identity-based habit system
          </div>
          <h1 className="font-display font-extrabold text-5xl sm:text-6xl lg:text-7xl leading-tight mb-6">
            Build Your Own{" "}
            <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">
              Life Operating System
            </span>
          </h1>
          <p className="text-[#a1a1a1] text-xl max-w-3xl mx-auto mb-10 leading-relaxed">
            Stop tracking habits. Start{" "}
            <em className="text-white not-italic font-medium">becoming</em> the person you
            want to be. LifeOS combines identity-based habits, goal tracking, and XP-powered
            skill growth into one powerful personal OS.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="btn-brand text-base px-8 py-3.5 flex items-center justify-center gap-2"
            >
              Start Building Your OS — Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/pricing"
              className="px-8 py-3.5 rounded-xl border border-[#2f2f2f] text-[#a1a1a1] hover:text-white hover:border-[#3f3f3f] transition-all font-medium text-base"
            >
              View Pricing
            </Link>
          </div>
          <p className="text-[#666] text-sm mt-5">
            Free forever · No credit card required · India-first pricing
          </p>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-16">
          <h2 className="font-display font-bold text-4xl mb-4">
            Everything you need to level up your life
          </h2>
          <p className="text-[#a1a1a1] text-lg max-w-2xl mx-auto">
            Four core pillars that work together to create lasting behavior change.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-6 hover:border-brand-500/30 transition-all duration-300 group hover:-translate-y-1"
            >
              <div className="w-12 h-12 rounded-xl bg-[#222] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="font-display font-bold text-white text-lg mb-2">
                {feature.title}
              </h3>
              <p className="text-[#a1a1a1] text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* XP/Gamification Section */}
      <section className="bg-[#141414] border-y border-[#1f1f1f] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-1.5 text-purple-300 text-sm font-medium mb-6">
                <Sparkles className="w-3.5 h-3.5" />
                RPG-Style Progression
              </div>
              <h2 className="font-display font-bold text-4xl mb-6">
                Turn your life into a{" "}
                <span className="text-brand-400">game worth playing</span>
              </h2>
              <p className="text-[#a1a1a1] text-lg mb-8 leading-relaxed">
                Every habit you complete earns XP. XP levels up your Skills and Life Areas
                — from Level 1 to mastery. The same dopamine hit as your favorite RPG, now
                powering your real life.
              </p>
              <div className="space-y-4">
                {[
                  "Complete a habit → earn XP instantly",
                  "XP fills your Skill bar → level up",
                  "1.5× XP curve keeps progression exciting",
                  "Level-up animation motivates consistency",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                      <svg className="w-3 h-3 text-brand-400" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <span className="text-[#d1d1d1] text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* Mock XP UI Preview */}
            <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-6 space-y-5">
              <p className="text-[#a1a1a1] text-xs font-medium uppercase tracking-wider">
                Skills Progress
              </p>
              {[
                { name: "Deep Work", level: 7, xp: 45, xpToNext: 100, color: "#e91e63" },
                { name: "Fitness", level: 5, xp: 72, xpToNext: 100, color: "#9c27b0" },
                { name: "Storytelling", level: 3, xp: 20, xpToNext: 100, color: "#3f51b5" },
              ].map((skill) => (
                <div key={skill.name} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-white text-sm font-medium">{skill.name}</span>
                    <span className="level-badge text-[10px]">Lv.{skill.level}</span>
                  </div>
                  <div className="h-2 bg-[#2a2a2a] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${skill.xp}%`,
                        background: `linear-gradient(90deg, ${skill.color}, #f472b6)`,
                      }}
                    />
                  </div>
                  <p className="text-[11px] text-[#666]">
                    {skill.xp}/{skill.xpToNext} XP
                  </p>
                </div>
              ))}
              <div className="pt-2 border-t border-[#2a2a2a]">
                <div className="flex items-center gap-2 text-brand-400 text-sm">
                  <TrendingUp className="w-4 h-4" />
                  <span className="font-medium">+35 XP this week</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-16">
          <h2 className="font-display font-bold text-4xl mb-4">
            Loved by India&apos;s builders & learners
          </h2>
          <p className="text-[#a1a1a1]">
            ⚠️ Placeholder testimonials — real reviews coming soon after launch
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-6"
            >
              <div className="flex mb-4">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p className="text-[#d1d1d1] text-sm leading-relaxed mb-4">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div>
                <p className="text-white font-semibold text-sm">{t.name}</p>
                <p className="text-[#666] text-xs">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-brand-600/20 to-purple-800/20 border-y border-brand-500/20 py-24">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-display font-bold text-4xl mb-4">
            Ready to build your life OS?
          </h2>
          <p className="text-[#a1a1a1] text-lg mb-8">
            Join thousands of people upgrading their lives. Free forever — upgrade when you
            need more power.
          </p>
          <Link
            href="/signup"
            className="btn-brand text-base px-10 py-4 inline-flex items-center gap-2"
          >
            Start for Free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1f1f1f] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-brand flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-display font-bold text-lg">LifeOS</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-[#666]">
              <Link href="/pricing" className="hover:text-white transition-colors">
                Pricing
              </Link>
              <Link href="/login" className="hover:text-white transition-colors">
                Sign In
              </Link>
              <Link href="/signup" className="hover:text-white transition-colors">
                Get Started
              </Link>
            </div>
            <div className="flex items-center gap-2 text-[#666] text-sm">
              <Shield className="w-4 h-4" />
              <span>Made with ❤️ in India</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
