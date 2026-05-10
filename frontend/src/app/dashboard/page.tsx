import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "~/server/auth";

export default async function DashboardPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
                vibe-coding-01
              </Link>
            </div>
            <div className="flex space-x-4">
              <Link href="/profile" className="text-slate-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">
                Profile
              </Link>
              <Link href="/api/auth/signout" className="text-red-400 hover:text-red-300 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                Logout
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8 shadow-2xl backdrop-blur-xl">
          <h1 className="text-3xl font-bold text-white mb-4">
            Welcome back, {session.user.name}!
          </h1>
          <p className="text-slate-400 mb-8">
            This is your personal dashboard. You have successfully authenticated using NextAuth and the Rocket backend.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-700/30 border border-slate-600 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-indigo-400 mb-2">Your Profile</h3>
              <p className="text-sm text-slate-400 mb-4">View and edit your personal information.</p>
              <Link href="/profile" className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">Go to Profile →</Link>
            </div>
            <div className="bg-slate-700/30 border border-slate-600 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-cyan-400 mb-2">Account Status</h3>
              <p className="text-sm text-slate-400">Your account is active and verified.</p>
            </div>
            <div className="bg-slate-700/30 border border-slate-600 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-emerald-400 mb-2">Recent Activity</h3>
              <p className="text-sm text-slate-400">Logged in successfully.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
