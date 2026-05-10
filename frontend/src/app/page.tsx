import Link from "next/link";
import { auth } from "~/server/auth";

export default async function Home() {
  const session = await auth();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white px-4">
      <div className="container flex flex-col items-center justify-center gap-12 py-16 text-center">
        <div className="space-y-4">
          <h1 className="text-6xl font-extrabold tracking-tight sm:text-[6rem] bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
            vibe-coding-01
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            Experience the future of full-stack development with Next.js T3 and Rust Rocket.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center">
          {session ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-xl bg-indigo-600 px-10 py-4 font-bold text-lg hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/20"
              >
                Go to Dashboard
              </Link>
              <Link
                href="/api/auth/signout"
                className="rounded-xl bg-slate-700/50 px-10 py-4 font-bold text-lg hover:bg-slate-700 transition-all border border-slate-600"
              >
                Sign out
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/register"
                className="rounded-xl bg-indigo-600 px-10 py-4 font-bold text-lg hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/20"
              >
                Get Started
              </Link>
              <Link
                href="/login"
                className="rounded-xl bg-slate-700/50 px-10 py-4 font-bold text-lg hover:bg-slate-700 transition-all border border-slate-600"
              >
                Sign in
              </Link>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 w-full max-w-5xl mt-8">
          <div className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700 backdrop-blur-xl">
            <h3 className="text-xl font-bold text-indigo-400 mb-2">T3 Stack</h3>
            <p className="text-slate-400 text-sm">Next.js, Tailwind, Prisma, and tRPC for a type-safe frontend.</p>
          </div>
          <div className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700 backdrop-blur-xl">
            <h3 className="text-xl font-bold text-indigo-400 mb-2">Rocket Rust</h3>
            <p className="text-slate-400 text-sm">High-performance, type-safe backend API powered by Rust.</p>
          </div>
          <div className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700 backdrop-blur-xl">
            <h3 className="text-xl font-bold text-indigo-400 mb-2">PostgreSQL</h3>
            <p className="text-slate-400 text-sm">Robust and scalable data storage for all your user profiles.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
