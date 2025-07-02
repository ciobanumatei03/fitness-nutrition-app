import Link from "next/link";
import {
  UserPlus,
  ArrowLeft,
  Home,
  Target,
  Activity,
  AlertCircle,
} from "lucide-react";

export default function AccountNotFound() {
  return (
    <div className="min-h-screen bg-custom-gradient flex items-center justify-center pt-[128px] py-4">
      <div className="max-w-2xl mx-auto text-center text-white">
        {/* Animated 404 Number */}
        <div className="relative mb-8">
          <h1 className="text-[120px] md:text-[200px] font-bold text-white/20 leading-none select-none">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              <div className="w-16 h-16 md:w-24 md:h-24 bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] rounded-full flex items-center justify-center animate-pulse">
                <UserPlus className="w-8 h-8 md:w-12 md:h-12 text-white" />
              </div>
              <div className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full animate-ping"></div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-6 mb-12">
          <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-transparent bg-clip-text">
            Account Setup Step Not Found
          </h2>
          <p className="text-lg text-gray-300 max-w-md mx-auto leading-relaxed">
            Looks like you&apos;ve taken a wrong turn in your fitness journey
            setup. This onboarding step doesn&apos;t exist.
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="mb-12">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <span className="text-sm text-gray-400">Invalid Step</span>
            </div>
          </div>

          {/* Mock Progress Bar */}
          <div className="w-full max-w-md mx-auto bg-white/10 rounded-full h-2 mb-4">
            <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] h-2 rounded-full w-0 animate-pulse"></div>
          </div>
          <p className="text-sm text-gray-400">
            Let&apos;s get you back on track
          </p>
        </div>

        {/* Floating Icons Animation */}
        <div className="relative mb-12 h-20">
          <Target className="absolute left-1/4 top-0 w-8 h-8 text-blue-400 animate-float-slow opacity-60" />
          <Activity className="absolute right-1/4 top-4 w-6 h-6 text-green-400 animate-float-medium opacity-60" />
          <UserPlus className="absolute left-1/3 top-8 w-7 h-7 text-purple-400 animate-float-fast opacity-60" />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            href="/account/create/goals"
            className="group flex items-center gap-3 bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] hover:opacity-90 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
          >
            <Target className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
            Start Account Setup
          </Link>

          <Link
            href="/"
            className="group flex items-center gap-3 bg-white/10 hover:bg-white/20 text-white border-2 border-white/20 hover:border-white/30 px-8 py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 backdrop-blur-sm"
          >
            <Home className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
            Go Home
          </Link>
        </div>

        {/* Quick Steps Overview */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-lg mx-auto">
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <div className="text-xl font-bold text-[var(--primary)] mb-1">
              Step 1
            </div>
            <div className="text-sm text-gray-300">Set Goals</div>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <div className="text-xl font-bold text-[var(--secondary)] mb-1">
              Step 2
            </div>
            <div className="text-sm text-gray-300">Activity Level</div>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <div className="text-xl font-bold text-purple-400 mb-1">Step 3</div>
            <div className="text-sm text-gray-300">Preferences</div>
          </div>
        </div>

        {/* Motivational Quote */}
        <div className="mt-12 p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 max-w-md mx-auto">
          <p className="text-gray-300 italic">
            &ldquo;Every expert was once a beginner. Every pro was once an
            amateur.&rdquo;
          </p>
          <p className="text-sm text-gray-400 mt-2">- Robin Sharma</p>
        </div>
      </div>

      {/* Background Decorations */}
      <div className="absolute top-10 left-10 w-20 h-20 bg-gradient-to-br from-[var(--primary)]/20 to-[var(--secondary)]/20 rounded-full animate-pulse blur-xl"></div>
      <div className="absolute bottom-10 right-10 w-32 h-32 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full animate-pulse delay-1000 blur-xl"></div>
      <div className="absolute top-1/3 right-20 w-16 h-16 bg-gradient-to-br from-green-400/20 to-emerald-400/20 rounded-full animate-pulse delay-500 blur-xl"></div>
    </div>
  );
}
