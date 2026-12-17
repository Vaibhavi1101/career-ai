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
  ArrowRight,
  ShieldCheck,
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

      <main className="motion-smooth flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground transition-colors duration-500 sm:px-6 sm:py-16">
        <div className="grid w-full max-w-6xl overflow-hidden rounded-[28px] border border-border bg-card shadow-2xl shadow-blue-950/10 transition-all duration-500 dark:shadow-black/30 md:rounded-[36px] lg:grid-cols-2">

          {/* LEFT PANEL */}
          <section className="relative hidden min-h-[700px] flex-col justify-between overflow-hidden bg-[linear-gradient(128deg,#1D4ED8_0%,#087568_34%,#5B21B6_100%)] p-10 text-white lg:flex xl:p-14">
            {/* Background decoration */}
            <div className="absolute inset-0 bg-[url('/career-bg.png')] bg-cover bg-center opacity-[0.12]" />
            <div className="absolute inset-0 bg-gradient-to-br from-blue-950/20 via-transparent to-violet-950/35" />

            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-300/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 -left-24 h-96 w-96 rounded-full bg-violet-300/20 blur-3xl" />
            <div className="pointer-events-none absolute bottom-1/3 right-1/4 h-64 w-64 rounded-full bg-blue-300/10 blur-3xl" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/25 bg-white/10 px-4 py-2 font-sans text-sm font-semibold text-emerald-100 shadow-sm backdrop-blur-sm transition-all duration-500 hover:border-emerald-200/50 hover:bg-white/15">
                <Sparkles className="h-4 w-4" />
                Welcome to CareerAI
              </div>

              <h1 className="mt-10 font-heading text-5xl font-extrabold leading-[1.12] tracking-tight xl:text-6xl">
                Welcome
                <br />
                <span className="bg-gradient-to-r from-blue-100 via-emerald-200 to-violet-200 bg-clip-text text-transparent">
                  Back.
                </span>
              </h1>

              <p className="mt-7 max-w-md font-sans text-lg leading-relaxed text-blue-50/90 xl:text-xl">
                Continue your AI-powered career journey with personalized
                insights, assessments, and guidance.
              </p>

              <div className="mt-12 space-y-7">
                <div className="group flex items-center gap-4 transition-transform duration-300 hover:translate-x-1">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-sm backdrop-blur-sm transition-all duration-300 group-hover:border-emerald-200/40 group-hover:bg-emerald-300/15">
                    <Sparkles className="h-5 w-5 text-emerald-200" />
                  </div>
                  <div>
                    <p className="font-sans font-bold">
                      AI Career Recommendations
                    </p>
                    <p className="mt-1 font-sans text-sm text-blue-100/80">
                      Discover paths aligned with your strengths.
                    </p>
                  </div>
                </div>

                <div className="group flex items-center gap-4 transition-transform duration-300 hover:translate-x-1">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-sm backdrop-blur-sm transition-all duration-300 group-hover:border-blue-200/40 group-hover:bg-blue-300/15">
                    <TrendingUp className="h-5 w-5 text-blue-200" />
                  </div>
                  <div>
                    <p className="font-sans font-bold">
                      Track Your Growth
                    </p>
                    <p className="mt-1 font-sans text-sm text-blue-100/80">
                      Keep your progress and goals in view.
                    </p>
                  </div>
                </div>

                <div className="group flex items-center gap-4 transition-transform duration-300 hover:translate-x-1">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-sm backdrop-blur-sm transition-all duration-300 group-hover:border-violet-200/40 group-hover:bg-violet-300/15">
                    <Target className="h-5 w-5 text-violet-200" />
                  </div>
                  <div>
                    <p className="font-sans font-bold">
                      Personalized Roadmaps
                    </p>
                    <p className="mt-1 font-sans text-sm text-blue-100/80">
                      Turn career goals into actionable steps.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex items-center gap-2 font-sans text-sm text-blue-100/90">
              <ShieldCheck className="h-4 w-4 text-emerald-200" />
              Your career journey, all in one place.
            </div>
          </section>

          {/* RIGHT PANEL */}
          <section className="flex items-center justify-center p-6 sm:p-10 md:p-12 xl:p-16">
            <div className="mx-auto w-full max-w-md">
              <div className="mb-8 lg:hidden">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 font-sans text-sm font-semibold text-emerald-700 transition-colors duration-300 dark:text-emerald-300">
                  <Sparkles className="h-4 w-4" />
                  Welcome to CareerAI
                </div>
              </div>

              <div>
                <p className="font-sans text-sm font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                  Your journey continues
                </p>

                <h2 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                  Login
                </h2>

                <p className="mt-4 font-sans text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Sign in to continue exploring your future.
                </p>
              </div>

              <form className="mt-9 space-y-6" onSubmit={handleLogin}>
                {/* EMAIL */}
                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-2 block font-sans text-sm font-semibold text-foreground"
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
                    className="w-full rounded-2xl border border-input bg-background px-5 py-4 font-sans text-foreground outline-none transition-all duration-300 placeholder:text-muted-foreground/70 hover:border-blue-500/50 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                {/* PASSWORD */}
                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-2 block font-sans text-sm font-semibold text-foreground"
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
                      className="w-full rounded-2xl border border-input bg-background px-5 py-4 pr-14 font-sans text-foreground outline-none transition-all duration-300 placeholder:text-muted-foreground/70 hover:border-blue-500/50 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted-foreground transition-all duration-300 hover:bg-muted hover:text-violet-600 dark:hover:text-violet-400"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* OPTIONS */}
                <div className="flex flex-wrap items-center justify-between gap-3 font-sans text-sm">
                  <label className="flex cursor-pointer items-center gap-2 text-muted-foreground transition-colors duration-200 hover:text-foreground">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-input accent-blue-600"
                    />
                    Remember me
                  </label>

                  <span className="text-muted-foreground/70">
                    Password reset coming soon
                  </span>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 font-sans text-sm text-red-600 dark:text-red-400"
                  >
                    {error}
                  </p>
                )}

                {/* LOGIN BUTTON */}
                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-center gap-3 rounded-2xl bg-[linear-gradient(128deg,#1D4ED8_0%,#087568_34%,#5B21B6_100%)] px-6 py-4 font-sans text-lg font-bold text-white shadow-lg shadow-blue-950/20 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {loading ? "Logging In..." : "Login"}
                  {!loading && (
                    <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                  )}
                </button>
              </form>

              {/* DIVIDER */}
              <div className="my-8 flex items-center gap-4">
                <div className="h-px flex-1 bg-border" />
                <span className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Or
                </span>
                <div className="h-px flex-1 bg-border" />
              </div>

              {/* GOOGLE SIGN-IN */}
              <button
                type="button"
                disabled
                className="w-full cursor-not-allowed rounded-2xl border border-border bg-muted/60 px-6 py-4 font-sans font-semibold text-muted-foreground opacity-70 transition-colors duration-300"
              >
                Google sign-in coming soon
              </button>

              {/* SIGNUP */}
              <p className="mt-8 text-center font-sans text-sm text-muted-foreground sm:text-base">
                Don&apos;t have an account?{" "}
                <Link
                  href="/signup"
                  className="font-bold text-blue-600 transition-colors duration-300 hover:text-violet-600 hover:underline dark:text-blue-400 dark:hover:text-violet-400"
                >
                  Create Account
                </Link>
              </p>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}