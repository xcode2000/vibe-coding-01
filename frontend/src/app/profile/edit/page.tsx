"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function EditProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    avatar: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated" && session?.user?.accessToken) {
      // Fetch current profile
      fetch("http://localhost:8000/api/user/me", {
        headers: {
          Authorization: `Bearer ${session.user.accessToken}`,
        },
      })
        .then(res => res.json())
        .then(data => {
          if (data.user) {
            setFormData({
              name: data.user.name || "",
              bio: data.user.bio || "",
              avatar: data.user.avatar || "",
            });
          }
        })
        .catch(() => setError("Failed to load profile data."))
        .finally(() => setFetching(false));
    }
  }, [session, status, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8000/api/user/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.user?.accessToken}`,
        },
        body: JSON.stringify({
          name: formData.name,
          bio: formData.bio,
          avatar: formData.avatar,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess("Profile updated successfully!");
        router.refresh();
        setTimeout(() => router.push("/profile"), 1500);
      } else {
        setError(data.message || "Update failed");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading" || fetching) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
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
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8 shadow-2xl backdrop-blur-xl">
          <h1 className="text-3xl font-bold text-white mb-8">Edit Profile</h1>

          {error && (
            <div className="rounded-lg bg-red-500/10 p-4 text-sm text-red-400 border border-red-500/20 mb-6">
              {error}
            </div>
          )}
          
          {success && (
            <div className="rounded-lg bg-emerald-500/10 p-4 text-sm text-emerald-400 border border-emerald-500/20 mb-6">
              {success}
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-300">Display Name</label>
                <input
                  id="name"
                  type="text"
                  required
                  className="mt-1 block w-full rounded-lg bg-slate-700/50 border border-slate-600 px-4 py-2.5 text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-indigo-500 transition-all outline-none"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              
              <div>
                <label htmlFor="avatar" className="block text-sm font-medium text-slate-300">Avatar URL</label>
                <input
                  id="avatar"
                  type="url"
                  className="mt-1 block w-full rounded-lg bg-slate-700/50 border border-slate-600 px-4 py-2.5 text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-indigo-500 transition-all outline-none"
                  placeholder="https://example.com/avatar.jpg"
                  value={formData.avatar}
                  onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                />
              </div>
              
              <div>
                <label htmlFor="bio" className="block text-sm font-medium text-slate-300">Bio</label>
                <textarea
                  id="bio"
                  rows={4}
                  className="mt-1 block w-full rounded-lg bg-slate-700/50 border border-slate-600 px-4 py-2.5 text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-indigo-500 transition-all outline-none resize-none"
                  placeholder="Tell us about yourself..."
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-4 pt-4 border-t border-slate-700">
              <Link
                href="/profile"
                className="px-6 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700/50 transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="flex justify-center rounded-lg bg-indigo-600 px-8 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all disabled:opacity-50 shadow-lg shadow-indigo-500/20"
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
