import Image from "next/image";
import Link from "next/link";

export default function NotLoggedInHomePage() {
  return (
    <main className="min-h-screen w-screen overflow-x-hidden bg-gradient-to-br from-gray-50 to-gray-100">
      <section className="pt-20 md:pt-25 pb-8 md:pb-12 mt-4 md:mt-7">
        <div className="max-w-[1200px] mx-auto py-4 px-4 md:p-6">
          <div className="flex flex-col md:flex-row items-center gap-6 md:gap-10">
            <div className="flex-1 text-center md:text-left">
              <div className="inline-block">
                <span className="bg-blue-100 text-blue-800 text-sm font-medium me-2 px-2.5 py-0.5 rounded-full mb-4 inline-block">
                  Welcome to FitLife
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 mb-4 md:mb-6 bg-clip-text text-transparent leading-tight">
                Transform Your Body,
                <br className="hidden md:block" /> Transform Your Life
              </h1>
              <p className="text-gray-600 text-base md:text-xl mb-6 md:mb-7 max-w-xl">
                Personalized workout plans, nutrition guidance, and progress
                tracking all in one place. Your fitness journey starts here.
              </p>

              <button className="bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white py-3 md:py-4 px-6 md:px-8 text-lg rounded-xl font-semibold hover:opacity-90 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                Start Your Journey
              </button>
            </div>
            <div className="relative flex-1 w-64 h-64 sm:w-72 sm:h-72 md:w-[500px] md:h-[500px] rounded-2xl overflow-hidden shadow-2xl transform hover:scale-105 transition-transform duration-300">
              <Image
                className="object-cover"
                src="/images/fitness.webp"
                alt="hero"
                fill
                quality={100}
                priority
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 bg-white">
        <div className="max-w-[1200px] my-0 mx-auto px-4 md:px-5">
          <div className="text-center mb-12">
            <span className="bg-purple-100 text-purple-800 text-sm font-medium px-2.5 py-0.5 rounded-full mb-4 inline-block">
              Features
            </span>
            <h2 className="text-2xl md:text-4xl font-bold mb-4 text-gray-900">
              Features Built For Your Goals
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-base md:text-lg">
              Everything you need to achieve your fitness goals, all in one
              place.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
            <div className="feature-card bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 group hover:-translate-y-1">
              <div className="feature-icon mb-4 bg-blue-100 p-3 rounded-xl w-14 h-14 flex items-center justify-center group-hover:bg-blue-600 transition-colors duration-300">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  className="w-8 h-8 text-blue-600 group-hover:text-white"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-300">
                Personalized Workout Plans
              </h3>
              <p className="text-gray-600">
                Get custom workout routines based on your goals, fitness level,
                and available equipment.
              </p>
            </div>

            <div className="feature-card bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 group hover:-translate-y-1">
              <div className="feature-icon mb-4 bg-purple-100 p-3 rounded-xl w-14 h-14 flex items-center justify-center group-hover:bg-purple-600 transition-colors duration-300">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  className="w-8 h-8 text-purple-600 group-hover:text-white"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors duration-300">
                Nutrition Tracking
              </h3>
              <p className="text-gray-600">
                Log meals, track macros, and get personalized nutrition
                recommendations to fuel your progress.
              </p>
            </div>

            <div className="feature-card bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 group hover:-translate-y-1">
              <div className="feature-icon mb-4 bg-green-100 p-3 rounded-xl w-14 h-14 flex items-center justify-center group-hover:bg-green-600 transition-colors duration-300">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  className="w-8 h-8 text-green-600 group-hover:text-white"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-green-600 transition-colors duration-300">
                Progress Tracking
              </h3>
              <p className="text-gray-600">
                Monitor your achievements with detailed analytics and
                visualizations of your fitness journey.
              </p>
            </div>

            <div className="feature-card bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 group hover:-translate-y-1">
              <div className="feature-icon mb-4 bg-orange-100 p-3 rounded-xl w-14 h-14 flex items-center justify-center group-hover:bg-orange-600 transition-colors duration-300">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  className="w-8 h-8 text-orange-600 group-hover:text-white"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors duration-300">
                Workout Timer
              </h3>
              <p className="text-gray-600">
                Built-in timer for interval training, rest periods, and tracking
                workout duration.
              </p>
            </div>

            <div className="feature-card bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 group hover:-translate-y-1">
              <div className="feature-icon mb-4 bg-red-100 p-3 rounded-xl w-14 h-14 flex items-center justify-center group-hover:bg-red-600 transition-colors duration-300">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  className="w-8 h-8 text-red-600 group-hover:text-white"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-red-600 transition-colors duration-300">
                Reminders & Notifications
              </h3>
              <p className="text-gray-600">
                Stay on track with customizable workout reminders and
                motivational notifications.
              </p>
            </div>

            <div className="feature-card bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 group hover:-translate-y-1">
              <div className="feature-icon mb-4 bg-indigo-100 p-3 rounded-xl w-14 h-14 flex items-center justify-center group-hover:bg-indigo-600 transition-colors duration-300">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  className="w-8 h-8 text-indigo-600 group-hover:text-white"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors duration-300">
                Community Support
              </h3>
              <p className="text-gray-600">
                Connect with like-minded fitness enthusiasts, share your journey
                with our supportive community.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-custom-gradient brightness-110 text-white">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 md:mb-6">
            Ready to Transform Your Fitness Journey?
          </h2>
          <p className="text-lg md:text-xl mb-8 md:mb-10 text-blue-100 max-w-2xl mx-auto">
            Join thousands of users who have achieved their fitness goals with
            FitLife. Your personalized plan is just a click away.
          </p>
          <Link
            className="inline-block bg-white text-blue-600 py-4 px-8 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform transition-all duration-300 hover:-translate-y-1 hover:bg-gray-50"
            href="/account/create/welcome"
          >
            Start Your Journey Now
          </Link>
          <Link href="/test">Test</Link>
        </div>
      </section>
    </main>
  );
}
