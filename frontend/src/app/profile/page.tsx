import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "~/server/auth";

export default async function ProfilePage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  // Fetch the full profile from Rocket backend using the access token
  const res = await fetch("http://localhost:8000/api/user/me", {
    headers: {
      Authorization: `Bearer ${session.user.accessToken}`,
    },
    cache: 'no-store'
  });

  const data = await res.json();
  const profile = data.user || null;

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
              <Link href="/dashboard" className="text-slate-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">
                Dashboard
              </Link>
              <Link href="/api/auth/signout" className="text-red-400 hover:text-red-300 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                Logout
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8 shadow-2xl backdrop-blur-xl">
          <div className="flex justify-between items-start mb-8">
            <h1 className="text-3xl font-bold text-white">Your Profile</h1>
            <Link 
              href="/profile/edit" 
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-lg shadow-indigo-500/20"
            >
              Edit Profile
            </Link>
          </div>

          {profile ? (
            <div className="space-y-6">
              <div className="flex items-center space-x-6">
                <div className="h-24 w-24 rounded-full bg-slate-700 border-2 border-indigo-500 overflow-hidden flex items-center justify-center text-3xl">
                  {profile.avatar ? (
                    <img src={profile.avatar} alt="Avatar" className="h-full w-full object-cover" />
                  ) : (
                    profile.name?.charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">{profile.name}</h2>
                  <p className="text-slate-400">{profile.email}</p>
                </div>
              </div>

              <div className="bg-slate-700/30 border border-slate-600 rounded-xl p-6 mt-8">
                <h3 className="text-lg font-semibold text-indigo-400 mb-4">About Me</h3>
                <p className="text-slate-300 whitespace-pre-wrap">
                  {profile.bio || "No bio provided yet."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="bg-slate-700/30 border border-slate-600 rounded-xl p-4">
                  <span className="block text-sm text-slate-400 mb-1">Account ID</span>
                  <span className="text-sm font-mono text-slate-300 break-all">{profile.id}</span>
                </div>
                <div className="bg-slate-700/30 border border-slate-600 rounded-xl p-4">
                  <span className="block text-sm text-slate-400 mb-1">Member Since</span>
                  <span className="text-sm text-slate-300">
                    {new Date(profile.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-slate-400 mb-4">Could not load profile data.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
