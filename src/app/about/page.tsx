
import Link from "next/link";
import {
  Brain,
  Compass,
  Target,
  Map,
  GraduationCap,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

const features = [
  {
    icon: Brain,
    title: "Career Assessments",
    description:
      "Explore your interests, personality and skills through dedicated assessments.",
    color:
      "bg-blue-500/10 text-blue-600 dark:bg-blue-400/15 dark:text-blue-400",
    border:
      "hover:border-blue-500/40",
  },
  {
    icon: Compass,
    title: "Career Exploration",
    description:
      "Discover career domains and possibilities across different industries.",
    color:
      "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400",
    border:
      "hover:border-emerald-500/40",
  },
  {
    icon: Target,
    title: "Personalized Insights",
    description:
      "Receive AI-generated reports highlighting your strengths, growth areas and potential career directions.",
    color:
      "bg-violet-500/10 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400",
    border:
      "hover:border-violet-500/40",
  },
  {
    icon: Map,
    title: "Career Roadmaps",
    description:
      "Turn your chosen career direction into practical learning steps and milestones.",
    color:
      "bg-sky-500/10 text-sky-600 dark:bg-sky-400/15 dark:text-sky-400",
    border:
      "hover:border-sky-500/40",
  },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-background text-foreground">
        {/* Hero */}
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-700 to-violet-800 px-6 py-24 text-white md:py-32">
          <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-violet-400/25 blur-3xl" />

          <div className="relative mx-auto max-w-5xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-semibold shadow-lg shadow-indigo-950/10 backdrop-blur-sm">
              <Sparkles className="h-4 w-4 text-emerald-300" />
              About CareerAI
            </div>

            <h1 className="mt-8 font-heading text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
              Helping Students Explore Their Future
            </h1>

            <p className="mx-auto mt-7 max-w-3xl font-sans text-lg leading-relaxed text-blue-100 md:text-xl">
              CareerAI brings career assessments, AI-generated insights and
              structured learning roadmaps together in one place, helping
              students make more informed decisions about their future.
            </p>

            <Link
              href="/explore"
              className="group mt-10 inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 font-sans font-bold text-indigo-700 shadow-lg shadow-indigo-950/20 transition-all duration-300 hover:-translate-y-1 hover:bg-blue-50 hover:shadow-xl"
            >
              Explore Career Assessments
              <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </section>

        {/* Purpose */}
        <section className="px-6 py-20 md:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center">
              <span className="font-sans text-sm font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-400">
                Our purpose
              </span>

              <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight md:text-5xl">
                Career decisions deserve clarity
              </h2>

              <p className="mt-6 font-sans text-lg leading-relaxed text-muted-foreground">
                Choosing a career can feel overwhelming when there are so many
                paths to consider. CareerAI is designed to help students reflect
                on their interests, understand their strengths, explore possible
                directions and plan practical next steps.
              </p>

              <div className="mx-auto mt-9 flex items-center justify-center gap-3">
                <span className="h-1.5 w-12 rounded-full bg-blue-500" />
                <span className="h-1.5 w-12 rounded-full bg-emerald-500" />
                <span className="h-1.5 w-12 rounded-full bg-violet-500" />
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-y border-border bg-muted/40 px-6 py-20 md:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl text-center">
              <span className="font-sans text-sm font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                What you can do
              </span>

              <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight md:text-5xl">
                Your career exploration toolkit
              </h2>

              <p className="mt-5 font-sans text-lg text-muted-foreground">
                A connected experience to help you move from self-discovery
                towards action.
              </p>
            </div>

            <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <article
                  key={feature.title}
                  className={`group rounded-3xl border border-border bg-card p-8 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl ${feature.border}`}
                >
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${feature.color}`}
                  >
                    <feature.icon className="h-7 w-7" />
                  </div>

                  <h3 className="mt-6 font-heading text-xl font-bold text-card-foreground">
                    {feature.title}
                  </h3>

                  <p className="mt-3 font-sans leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="px-6 py-20 md:py-24">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] border border-violet-500/20 bg-gradient-to-br from-blue-500/10 via-emerald-500/10 to-violet-500/15 p-8 text-center md:p-14">
            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />

            <div className="relative">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
                <GraduationCap className="h-9 w-9 text-violet-600 dark:text-violet-400" />
              </div>

              <h2 className="mt-6 font-heading text-3xl font-extrabold tracking-tight md:text-4xl">
                Your future is yours to shape
              </h2>

              <p className="mx-auto mt-5 max-w-2xl font-sans text-lg leading-relaxed text-muted-foreground">
                Use CareerAI as a starting point for reflection and exploration.
                Your interests, experiences and decisions remain central to
                choosing the path that is right for you.
              </p>

              <Link
                href="/signup"
                className="group mt-8 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-8 py-4 font-sans font-bold text-white shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/30"
              >
                Get Started
                <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}