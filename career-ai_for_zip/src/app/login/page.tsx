
"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import {
  Sparkles,
  TrendingUp,
  Target,
  Eye,
  EyeOff,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email address and password.");
      return;
    }

    try {
      setLoading(true);

      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) {
        throw loginError;
      }

      const pendingAssessment = localStorage.getItem("pendingAssessment");

      if (pendingAssessment) {
        router.replace("/results");
      } else {
        router.replace("/dashboard");
      }
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Something went wrong while logging in."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#f5f5f7] flex items-center justify-center px-6 py-20">
        <div className="max-w-6xl w-full grid lg:grid-cols-2 bg-white rounded-[40px] overflow-hidden shadow-2xl border border-zinc-200">

          {/* LEFT SIDE */}
          <div className="relative hidden lg:flex flex-col justify-center bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-16 text-white overflow-hidden">
            <div className="absolute inset-0 opacity-20 bg-[url('/career-bg.png')] bg-cover bg-center" />

            <div className="relative z-10">
              <h1 className="text-6xl font-extrabold leading-tight">
                Welcome
                <br />
                Back
              </h1>

              <p className="mt-8 text-xl leading-relaxed text-zinc-100">
                Continue your AI-powered career journey with personalized
                insights, assessments, and guidance.
              </p>

              <div className="mt-12 space-y-5 text-lg">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-blue-200" />
                  <p>AI Career Recommendations</p>
                </div>

                <div className="flex items-center gap-3">
                  <TrendingUp className="w-5 h-5 text-blue-200" />
                  <p>Track Your Growth & Progress</p>
                </div>

                <div className="flex items-center gap-3">
                  <Target className="w-5 h-5 text-blue-200" />
                  <p>Personalized Career Roadmaps</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="p-8 md:p-14 flex flex-col justify-center">
            <div className="max-w-md w-full mx-auto">
              <h2 className="text-5xl font-extrabold text-zinc-900">
                Login
              </h2>

              <p className="mt-4 text-zinc-600 text-lg">
                Sign in to continue exploring your future.
              </p>

              <form
                className="mt-10 space-y-6"
                onSubmit={handleLogin}
              >
                {/* EMAIL */}
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-sm font-semibold text-zinc-700 mb-2"
                  >
                    Email Address
                  </label>

                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-zinc-300 px-5 py-4 outline-none focus:ring-2 focus:ring-blue-500 transition text-zinc-900 placeholder:text-zinc-400"
                  />
                </div>

                {/* PASSWORD */}
                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-semibold text-zinc-700 mb-2"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-2xl border border-zinc-300 px-5 py-4 pr-14 outline-none focus:ring-2 focus:ring-blue-500 transition text-zinc-900 placeholder:text-zinc-400"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-zinc-500"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* OPTIONS */}
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-zinc-600">
                    <input type="checkbox" />
                    Remember me
                  </label>

                  <span className="text-zinc-400">
                    Password reset coming soon
                  </span>
                </div>

                {error && (
                  <p role="alert" className="text-red-600 text-sm">
                    {error}
                  </p>
                )}

                {/* BUTTON */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold text-lg shadow-lg hover:scale-[1.02] transition duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? "Logging In..." : "Login"}
                </button>
              </form>

              {/* DIVIDER */}
              <div className="flex items-center gap-4 my-8">
                <div className="flex-1 h-px bg-zinc-300" />
                <span className="text-zinc-500 text-sm">OR</span>
                <div className="flex-1 h-px bg-zinc-300" />
              </div>

              <button
                type="button"
                disabled
                className="w-full py-4 rounded-2xl border border-zinc-300 bg-zinc-100 font-semibold text-zinc-500 cursor-not-allowed"
              >
                Google sign-in coming soon
              </button>

              {/* SIGNUP */}
              <p className="mt-8 text-center text-zinc-600">
                Don&apos;t have an account?{" "}
                <Link
                  href="/signup"
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Create Account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}