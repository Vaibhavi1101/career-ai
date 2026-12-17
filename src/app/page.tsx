import Link from "next/link";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

import {
  Brain,
  Map,
  Target,
  Wallet,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Compass,
  GraduationCap,
  Route,
  TrendingUp,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI Career & Interest Tests",
    description:
      "Explore your interests, personality and skills through assessments designed to help you understand yourself better.",
    accent: "blue",
  },
  {
    icon: Map,
    title: "Personalized Roadmaps",
    description:
      "Get structured, step-by-step learning roadmaps tailored to your career goals and development.",
    accent: "emerald",
  },
  {
    icon: Target,
    title: "Action Plans & Tracking",
    description:
      "Turn career goals into achievable milestones and track your progress along the way.",
    accent: "violet",
  },
  {
    icon: Wallet,
    title: "Student-Friendly Access",
    description:
      "Explore your possibilities with a platform designed around the needs of students.",
    accent: "blue",
  },
];

const journeySteps = [
  {
    number: "01",
    icon: Brain,
    title: "Discover Yourself",
    description:
      "Take interest, personality and skill assessments to understand your strengths and preferences.",
    accent: "blue",
  },
  {
    number: "02",
    icon: Compass,
    title: "Explore Careers",
    description:
      "Explore possible career directions and discover opportunities that connect with your profile.",
    accent: "emerald",
  },
  {
    number: "03",
    icon: Route,
    title: "Build Your Roadmap",
    description:
      "Get personalized learning recommendations and practical steps towards your career goals.",
    accent: "violet",
  },
  {
    number: "04",
    icon: TrendingUp,
    title: "Track Your Growth",
    description:
      "Follow your career journey, complete milestones and keep moving towards your goals.",
    accent: "blue",
  },
];

const accentStyles: Record<string, string> = {
  blue: "bg-blue-500/10 text-blue-600 border-blue-500/15 dark:text-blue-400 group-hover:bg-blue-500/15",
  emerald:
    "bg-emerald-500/10 text-emerald-600 border-emerald-500/15 dark:text-emerald-400 group-hover:bg-emerald-500/15",
  violet:
    "bg-violet-500/10 text-violet-600 border-violet-500/15 dark:text-violet-400 group-hover:bg-violet-500/15",
};

const cardMotion = "career-card-motion";

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main className="min-h-screen overflow-hidden bg-background text-foreground transition-colors duration-500">
        {/* HERO */}
        <section className="relative isolate flex min-h-[620px] items-center justify-center overflow-hidden bg-blue-900 text-center sm:min-h-[680px] lg:min-h-[720px]">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2000&auto=format&fit=crop"
              alt="Students exploring opportunities through technology"
              className="h-full w-full object-cover object-center"
            />

            {/* Soft blue overlay in both themes */}
            <div className="absolute inset-0 bg-blue-900/35 transition-colors duration-700 dark:bg-blue-950/40" />

            <div className="absolute inset-0 bg-gradient-to-r from-blue-900/40 via-blue-800/20 to-indigo-900/35 transition-colors duration-700 dark:from-blue-950/45 dark:via-indigo-950/25 dark:to-violet-950/40" />

            <div className="absolute inset-0 bg-gradient-to-t from-blue-950/40 via-transparent to-blue-950/10 transition-colors duration-700 dark:from-slate-950/45 dark:to-slate-950/15" />
          </div>

          {/* Ambient accents */}
          <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-blue-500/20 blur-[100px]" />
          <div className="pointer-events-none absolute right-0 top-20 h-96 w-96 rounded-full bg-indigo-500/20 blur-[110px]" />
          <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-emerald-500/10 blur-[100px]" />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 sm:py-28 lg:px-12">
            <div className="mx-auto max-w-5xl animate-in fade-in slide-in-from-bottom-5 duration-700">
              <h1 className="font-heading text-4xl font-extrabold leading-[1.12] tracking-tight text-white drop-shadow-lg sm:text-5xl md:text-6xl lg:text-7xl">
                Discover your Career
                <span className="block">Path with AI</span>
              </h1>

              <p className="mx-auto mt-8 max-w-5xl font-sans text-lg font-medium leading-relaxed text-white drop-shadow-md sm:text-xl md:text-2xl">
                Take our intelligent assessments to uncover your strengths,
                interests, and ideal career paths. Get personalized roadmaps
                designed just for you.
              </p>

              <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link
                  href="/test?type=interest"
                  className="group inline-flex min-h-[68px] min-w-[300px] items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-700 px-10 py-5 font-sans text-lg font-bold text-white shadow-2xl shadow-blue-950/30 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:brightness-110 hover:shadow-blue-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-900 motion-reduce:transform-none motion-reduce:transition-none sm:min-w-[320px] sm:text-xl"
                >
                  Take Free Career Test
                  <ArrowRight className="h-6 w-6 transition-transform duration-500 group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/explore"
                  className="inline-flex min-h-[60px] items-center justify-center gap-2 rounded-2xl border border-white/50 bg-blue-950/20 px-8 py-4 font-sans text-base font-semibold text-white shadow-sm backdrop-blur-sm transition-all duration-500 hover:-translate-y-1 hover:border-white/80 hover:bg-blue-950/35 motion-reduce:transform-none motion-reduce:transition-none sm:text-lg"
                >
                  <Compass className="h-5 w-5" />
                  Explore Careers
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 font-sans text-sm text-white/95 sm:text-base">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Discover your strengths
                </span>

                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Explore career options
                </span>

                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Build your roadmap
                </span>
              </div>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-blue-600 via-emerald-500 to-violet-600" />
        </section>

        {/* FEATURES */}
        <section className="relative px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
          <div className="pointer-events-none absolute -right-32 top-20 h-80 w-80 rounded-full bg-violet-500/[0.06] blur-[100px]" />
          <div className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-blue-500/[0.06] blur-[100px]" />

          <div className="relative mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 font-sans text-xs font-bold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-300 sm:text-sm">
                <Sparkles className="h-4 w-4" />
                The CareerAI Experience
              </span>

              <h2 className="mt-6 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">
                Why Choose{" "}
                <span className="text-blue-600 dark:text-blue-400">
                  Career
                </span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  AI
                </span>
                ?
              </h2>

              <p className="mt-5 font-sans text-base leading-relaxed text-muted-foreground sm:text-lg">
                More than just assessments. Get tools that help you understand
                your strengths, explore possibilities and plan your next steps.
              </p>

              <div className="mt-7 flex justify-center gap-2">
                <span className="h-1.5 w-10 rounded-full bg-blue-500" />
                <span className="h-1.5 w-10 rounded-full bg-emerald-500" />
                <span className="h-1.5 w-10 rounded-full bg-violet-500" />
              </div>
            </div>

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
              {features.map((item, index) => (
                <article
                  key={item.title}
                  className={`group relative overflow-hidden rounded-3xl border border-border bg-card p-7 shadow-sm hover:border-blue-500/30 hover:shadow-blue-950/5 dark:hover:shadow-black/20 ${cardMotion}`}
                >
                  <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-blue-500/[0.04] blur-3xl transition-colors duration-700 group-hover:bg-violet-500/[0.10]" />

                  <div className="relative">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl border transition-all duration-700 ease-out group-hover:rotate-3 group-hover:scale-110 ${accentStyles[item.accent]}`}
                    >
                      <item.icon className="h-7 w-7" />
                    </div>

                    <span className="mt-7 block font-heading text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                      0{index + 1}
                    </span>

                    <h3 className="mt-3 font-heading text-xl font-bold leading-snug text-card-foreground">
                      {item.title}
                    </h3>

                    <p className="mt-4 font-sans text-sm leading-7 text-muted-foreground">
                      {item.description}
                    </p>

                    <div className="mt-7 h-1 w-10 rounded-full bg-gradient-to-r from-blue-500 via-emerald-500 to-violet-500 transition-all duration-700 ease-out group-hover:w-20" />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* YOUR CAREER JOURNEY */}
        <section className="relative overflow-hidden border-y border-border bg-muted/40 px-5 py-20 transition-colors duration-500 sm:px-8 sm:py-24 lg:px-12">
          <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-blue-500/[0.06] blur-[100px]" />
          <div className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-violet-500/[0.06] blur-[100px]" />

          <div className="relative mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 font-sans text-xs font-bold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-300 sm:text-sm">
                <GraduationCap className="h-4 w-4" />
                From Discovery to Direction
              </span>

              <h2 className="mt-6 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">
                Your Career Journey,
                <span className="block bg-gradient-to-r from-blue-600 via-emerald-600 to-violet-600 bg-clip-text text-transparent dark:from-blue-400 dark:via-emerald-400 dark:to-violet-400">
                  Simplified
                </span>
              </h2>

              <p className="mt-5 font-sans text-base leading-relaxed text-muted-foreground sm:text-lg">
                A clearer way to understand yourself, explore possibilities
                and take meaningful steps towards your future.
              </p>
            </div>

            <div className="relative mt-14 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
              {journeySteps.map((step) => (
                <article
                  key={step.number}
                  className={`group relative rounded-3xl border border-border bg-card p-7 shadow-sm hover:border-violet-500/30 hover:shadow-violet-950/5 ${cardMotion}`}
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl border transition-all duration-700 ease-out group-hover:-rotate-3 group-hover:scale-110 ${accentStyles[step.accent]}`}
                    >
                      <step.icon className="h-7 w-7" />
                    </div>

                    <span className="font-heading text-3xl font-extrabold text-muted-foreground/30 transition-colors duration-500 group-hover:text-violet-500/60">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-7 font-heading text-xl font-bold text-card-foreground">
                    {step.title}
                  </h3>

                  <p className="mt-3 font-sans text-sm leading-7 text-muted-foreground">
                    {step.description}
                  </p>

                  <div className="mt-7 h-1 w-10 rounded-full bg-gradient-to-r from-blue-500 via-emerald-500 to-violet-500 transition-all duration-700 ease-out group-hover:w-20" />
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="relative overflow-hidden px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="relative isolate overflow-hidden rounded-[30px] border border-white/25 bg-gradient-to-r from-[#4f67d8] via-[#67b2f5] to-[#5d7df0] px-6 py-16 text-center shadow-xl shadow-blue-950/10 transition-all duration-700 dark:border-white/15 dark:from-[#304FAE] dark:via-[#287DAE] dark:to-[#493C9D] sm:rounded-[40px] sm:px-12 sm:py-20">
              {/* Softer gradient lighting */}
              <div className="pointer-events-none absolute -left-20 -top-24 h-80 w-80 rounded-full bg-blue-300/25 blur-[90px]" />
              <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-violet-300/25 blur-[100px]" />
              <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-emerald-300/20 blur-[90px]" />

              <div className="relative mx-auto max-w-4xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-white shadow-lg backdrop-blur-sm transition-transform duration-700 hover:rotate-6 hover:scale-110">
                  <Sparkles className="h-7 w-7" />
                </div>

                <h2 className="mt-7 font-heading text-3xl font-extrabold leading-tight tracking-tight text-white drop-shadow-md sm:text-4xl md:text-5xl lg:text-6xl">
                  Ready to Discover Your Future?
                </h2>

                <p className="mx-auto mt-6 max-w-3xl font-sans text-base italic leading-relaxed text-white/95 sm:text-lg md:text-xl">
                  Take the first step towards your dream career. Our
                  AI-powered assessments help you explore your strengths and
                  discover possible directions.
                </p>

                <Link
                  href="/test?type=interest"
                  className="group mt-10 inline-flex min-h-[68px] min-w-[280px] items-center justify-center gap-3 rounded-2xl border border-white/90 bg-white px-10 py-5 font-sans text-lg font-bold text-slate-950 shadow-xl shadow-blue-950/15 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:bg-blue-50 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-700 motion-reduce:transform-none motion-reduce:transition-none sm:min-w-[310px] sm:text-xl dark:bg-slate-100 dark:hover:bg-white"
                >
                  Start Your Journey
                  <ArrowRight className="h-5 w-5 transition-transform duration-500 group-hover:translate-x-1" />
                </Link>

                <p className="mt-5 font-sans text-sm text-white/90">
                  Your next step starts with discovering what makes you, you.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}