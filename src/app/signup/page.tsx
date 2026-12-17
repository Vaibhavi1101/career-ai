"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { supabase } from "@/lib/supabase";
import {
  Rocket,
  Brain,
  BookOpen,
  Eye,
  EyeOff,
  Sparkles,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

export default function SignupPage() {
  const router = useRouter();

  const [accepted, setAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!name.trim()) {
      newErrors.name = "Full name is required.";
    }

    if (!email.trim()) {
      newErrors.email = "Email is required.";
    } else if (
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email.trim())
    ) {
      newErrors.email = "Invalid email address.";
    }

    if (!password) {
      newErrors.password = "Password is required.";
    } else if (!/^(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
      newErrors.password =
        "Use at least 8 characters, 1 uppercase letter and 1 number.";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    if (!validateForm()) return;

    if (!accepted) {
      setError("Please agree to the Terms & Conditions and Privacy Policy.");
      return;
    }

    try {
      setLoading(true);

      const { data, error: signupError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim(),
          },
        },
      });

      if (signupError) {
        throw signupError;
      }

      if (!data.user) {
        throw new Error(
          "Account creation could not be completed. Please try again."
        );
      }

      // The database trigger creates the profile automatically.
      // Do not manually insert into public.profiles here.

      if (data.session) {
        router.replace("/dashboard");
      } else {
        setSuccessMessage(
          "Your account has been created. Please check your email to confirm your account before logging in."
        );
      }
    } catch (signupError) {
      setError(
        signupError instanceof Error
          ? signupError.message
          : "Something went wrong while creating your account."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-2xl border border-input bg-background px-5 py-4 font-sans text-foreground outline-none transition-all duration-300 placeholder:text-muted-foreground/70 hover:border-blue-500/50 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

  const labelClass =
    "mb-2 block font-sans text-sm font-semibold text-foreground";

  const errorClass =
    "mt-2 font-sans text-sm text-red-600 dark:text-red-400";

  return (
    <>
      <Navbar />

      <main className="motion-smooth flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground transition-colors duration-500 sm:px-6 sm:py-14">
        <div className="grid w-full max-w-6xl overflow-hidden rounded-[28px] border border-border bg-card shadow-2xl shadow-blue-950/10 transition-all duration-500 dark:shadow-black/30 md:rounded-[36px] lg:grid-cols-2">

          {/* LEFT PANEL */}
          <section className="relative hidden min-h-[820px] flex-col justify-between overflow-hidden bg-[linear-gradient(128deg,#1D4ED8_0%,#087568_34%,#5B21B6_100%)] p-10 text-white lg:flex xl:p-14">
            <div className="absolute inset-0 bg-[url('/career-bg.png')] bg-cover bg-center opacity-[0.12]" />
            <div className="absolute inset-0 bg-gradient-to-br from-blue-950/20 via-transparent to-violet-950/35" />

            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-300/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 -left-24 h-96 w-96 rounded-full bg-violet-300/20 blur-3xl" />
            <div className="pointer-events-none absolute bottom-1/3 right-1/4 h-64 w-64 rounded-full bg-blue-300/10 blur-3xl" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/25 bg-white/10 px-4 py-2 font-sans text-sm font-semibold text-emerald-100 shadow-sm backdrop-blur-sm transition-all duration-300 hover:border-emerald-200/50 hover:bg-white/15">
                <Sparkles className="h-4 w-4" />
                Your future starts here
              </div>

              <h1 className="mt-10 font-heading text-5xl font-extrabold leading-[1.12] tracking-tight xl:text-6xl">
                Start Your
                <br />
                <span className="bg-gradient-to-r from-blue-100 via-emerald-200 to-violet-200 bg-clip-text text-transparent">
                  Journey.
                </span>
              </h1>

              <p className="mt-7 max-w-md font-sans text-lg leading-relaxed text-blue-50/90 xl:text-xl">
                Create your account and unlock AI-powered career guidance,
                assessments, and personalized roadmaps.
              </p>

              <div className="mt-12 space-y-7">
                <div className="group flex items-center gap-4 transition-transform duration-300 hover:translate-x-1">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-sm backdrop-blur-sm transition-all duration-300 group-hover:border-emerald-200/40 group-hover:bg-emerald-300/15">
                    <Rocket className="h-5 w-5 text-emerald-200" />
                  </div>
                  <div>
                    <p className="font-sans font-bold">Discover Career Paths</p>
                    <p className="mt-1 font-sans text-sm text-blue-100/80">
                      Explore possibilities that fit your ambitions.
                    </p>
                  </div>
                </div>

                <div className="group flex items-center gap-4 transition-transform duration-300 hover:translate-x-1">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-sm backdrop-blur-sm transition-all duration-300 group-hover:border-blue-200/40 group-hover:bg-blue-300/15">
                    <Brain className="h-5 w-5 text-blue-200" />
                  </div>
                  <div>
                    <p className="font-sans font-bold">AI-Powered Assessments</p>
                    <p className="mt-1 font-sans text-sm text-blue-100/80">
                      Understand your interests and strengths.
                    </p>
                  </div>
                </div>

                <div className="group flex items-center gap-4 transition-transform duration-300 hover:translate-x-1">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-sm backdrop-blur-sm transition-all duration-300 group-hover:border-violet-200/40 group-hover:bg-violet-300/15">
                    <BookOpen className="h-5 w-5 text-violet-200" />
                  </div>
                  <div>
                    <p className="font-sans font-bold">Personalized Roadmaps</p>
                    <p className="mt-1 font-sans text-sm text-blue-100/80">
                      Turn your goals into actionable steps.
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
          <section className="flex items-center justify-center p-6 sm:p-9 md:p-12 xl:p-14">
            <div className="mx-auto w-full max-w-md">
              <div className="mb-7 lg:hidden">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 font-sans text-sm font-semibold text-emerald-700 transition-colors duration-300 dark:text-emerald-300">
                  <Sparkles className="h-4 w-4" />
                  Your future starts here
                </div>
              </div>

              <div>
                <p className="font-sans text-sm font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                  Create your account
                </p>

                <h2 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                  Join CareerAI
                </h2>

                <p className="mt-4 font-sans text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Take the first step towards discovering your future.
                </p>
              </div>

              <form
                className="mt-8 space-y-5"
                onSubmit={handleSignup}
                noValidate
              >
                {/* NAME */}
                <div>
                  <label htmlFor="signup-name" className={labelClass}>
                    Full Name
                  </label>

                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className={inputClass}
                  />

                  {errors.name && (
                    <p className={errorClass}>{errors.name}</p>
                  )}
                </div>

                {/* EMAIL */}
                <div>
                  <label htmlFor="signup-email" className={labelClass}>
                    Email Address
                  </label>

                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />

                  {errors.email && (
                    <p className={errorClass}>{errors.email}</p>
                  )}
                </div>

                {/* PASSWORD */}
                <div>
                  <label htmlFor="signup-password" className={labelClass}>
                    Password
                  </label>

                  <div className="relative">
                    <input
                      id="signup-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a password"
                      className={`${inputClass} pr-14`}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted-foreground transition-all duration-300 hover:bg-muted hover:text-violet-600 dark:hover:text-violet-400"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>

                  {errors.password && (
                    <p className={errorClass}>{errors.password}</p>
                  )}

                  <p className="mt-2 font-sans text-xs leading-relaxed text-muted-foreground">
                    At least 8 characters, including 1 uppercase letter and 1 number.
                  </p>
                </div>

                {/* CONFIRM PASSWORD */}
                <div>
                  <label
                    htmlFor="signup-confirm-password"
                    className={labelClass}
                  >
                    Confirm Password
                  </label>

                  <div className="relative">
                    <input
                      id="signup-confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm your password"
                      className={`${inputClass} pr-14`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted-foreground transition-all duration-300 hover:bg-muted hover:text-violet-600 dark:hover:text-violet-400"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>

                  {errors.confirmPassword && (
                    <p className={errorClass}>{errors.confirmPassword}</p>
                  )}
                </div>

                {/* TERMS */}
                <label className="flex cursor-pointer items-start gap-3 font-sans text-sm leading-relaxed text-muted-foreground">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 shrink-0 rounded border-input accent-blue-600"
                    checked={accepted}
                    onChange={(e) => setAccepted(e.target.checked)}
                  />

                  <span>
                    I agree to the{" "}
                    <Link
                      href="/terms-and-conditions"
                      className="font-semibold text-blue-600 transition-colors duration-300 hover:text-violet-600 hover:underline dark:text-blue-400 dark:hover:text-violet-400"
                    >
                      Terms & Conditions
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy-policy"
                      className="font-semibold text-blue-600 transition-colors duration-300 hover:text-violet-600 hover:underline dark:text-blue-400 dark:hover:text-violet-400"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 font-sans text-sm text-red-600 dark:text-red-400"
                  >
                    {error}
                  </p>
                )}

                {successMessage && (
                  <p
                    role="status"
                    className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 font-sans text-sm leading-relaxed text-emerald-700 dark:text-emerald-300"
                  >
                    {successMessage}
                  </p>
                )}

                {/* CREATE ACCOUNT */}
                <button
                  type="submit"
                  disabled={loading || !accepted}
                  className={`group flex w-full items-center justify-center gap-3 rounded-2xl px-6 py-4 font-sans text-lg font-bold text-white shadow-lg transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                    accepted
                      ? "bg-[linear-gradient(128deg,#1D4ED8_0%,#087568_34%,#5B21B6_100%)] shadow-blue-950/20 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-xl"
                      : "cursor-not-allowed bg-muted-foreground/40 shadow-none"
                  } disabled:cursor-not-allowed disabled:opacity-70`}
                >
                  {loading ? "Creating Account..." : "Create Account"}

                  {!loading && (
                    <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                  )}
                </button>
              </form>

              {/* DIVIDER */}
              <div className="my-7 flex items-center gap-4">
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

              {/* LOGIN */}
              <p className="mt-8 text-center font-sans text-sm text-muted-foreground sm:text-base">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-bold text-blue-600 transition-colors duration-300 hover:text-violet-600 hover:underline dark:text-blue-400 dark:hover:text-violet-400"
                >
                  Login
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