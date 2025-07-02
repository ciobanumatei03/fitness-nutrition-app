import Link from "next/link";
import {
  Home,
  Search,
  ArrowLeft,
  Activity,
  Dumbbell,
  Heart,
} from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-2xl mx-auto text-center">
        {/* Animated 404 Number */}
        <div className="relative mb-8">
          <h1 className="text-[120px] md:text-[200px] font-bold text-gray-200 leading-none select-none">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              <Dumbbell className="w-16 h-16 md:w-24 md:h-24 text-indigo-600 animate-bounce" />
              <div className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-6 mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
            Oops! Page Not Found
          </h2>
          <p className="text-lg text-gray-600 max-w-md mx-auto leading-relaxed">
            It seems like you&apos;ve wandered off the fitness path. The page
            you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
        </div>

        {/* Floating Icons Animation */}
        <div className="relative mb-12 h-20">
          <Activity className="absolute left-1/4 top-0 w-8 h-8 text-blue-400 animate-float-slow" />
          <Heart className="absolute right-1/4 top-4 w-6 h-6 text-pink-400 animate-float-medium" />
          <Search className="absolute left-1/3 top-8 w-7 h-7 text-green-400 animate-float-fast" />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            href="/"
            className="group flex items-center gap-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
          >
            <Home className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
            Go Home
          </Link>

          <Link
            href="/dashboard"
            className="group flex items-center gap-3 bg-white hover:bg-gray-50 text-gray-700 border-2 border-gray-200 hover:border-gray-300 px-8 py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-300" />
            Go Back
          </Link>
        </div>

        {/* Fun Stats */}
        <div className="mt-16 grid grid-cols-3 gap-8 max-w-md mx-auto">
          <div className="text-center">
            <div className="text-2xl font-bold text-indigo-600">99%</div>
            <div className="text-sm text-gray-500">Pages Found</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">24/7</div>
            <div className="text-sm text-gray-500">Support</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-pink-600">100+</div>
            <div className="text-sm text-gray-500">Features</div>
          </div>
        </div>
      </div>

      {/* Background Decorations */}
      <div className="absolute top-10 left-10 w-20 h-20 bg-gradient-to-br from-blue-200 to-indigo-200 rounded-full opacity-20 animate-pulse"></div>
      <div className="absolute bottom-10 right-10 w-32 h-32 bg-gradient-to-br from-purple-200 to-pink-200 rounded-full opacity-20 animate-pulse delay-1000"></div>
      <div className="absolute top-1/3 right-20 w-16 h-16 bg-gradient-to-br from-green-200 to-emerald-200 rounded-full opacity-20 animate-pulse delay-500"></div>
    </div>
  );
}
