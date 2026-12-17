"use client";

import { useState } from "react";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { useRouter } from "next/navigation";

import {
  Brain,
  Briefcase,
  Palette,
  Scale,
  Stethoscope,
  Cpu,
  ChartColumn,
  Newspaper,
  Sparkles,
  BadgeCheck,
  ArrowRight,
  CheckCircle2,
  RotateCw,
  Cog,
  BookOpen,
  GraduationCap,
} from "lucide-react";

const domains = [
  {
    title: "Engineering",
    id: "engineering",
    careers: [
      "Computer Science & Engineering",
      "Mechanical Engineering",
      "Civil Engineering",
      "Electrical Engineering",
      "Electronics Engineering",
      "Chemical Engineering",
      "Aerospace Engineering",
      "Biomedical Engineering",
      "Automobile Engineering",
      "Environmental Engineering",
    ],
    icon: Cog,
    accent: "blue",
  },
  {
    title: "Medical & Healthcare",
    id: "medical-healthcare",
    careers: [
      "Medicine",
      "Dentistry",
      "Nursing",
      "Pharmacy",
      "Physiotherapy",
      "Psychology",
      "Biotechnology",
      "Veterinary Science",
      "Medical Research",
      "Healthcare Management",
    ],
    icon: Stethoscope,
    accent: "emerald",
  },
  {
    title: "Business & Finance",
    id: "business-finance",
    careers: [
      "Marketing",
      "Finance",
      "Banking",
      "Entrepreneurship",
      "Investment Management",
      "Business Analytics",
      "Economics",
      "Accounting",
      "Insurance",
      "International Business",
    ],
    icon: Briefcase,
    accent: "violet",
  },
  {
    title: "Design & Creativity",
    id: "design-creativity",
    careers: [
      "UI/UX Design",
      "Graphic Design",
      "Animation",
      "Fashion Design",
      "Interior Design",
      "Product Design",
      "Illustration",
      "Industrial Design",
      "Photography",
      "Visual Arts",
    ],
    icon: Palette,
    accent: "blue",
  },
  {
    title: "Law & Civil Services",
    id: "law-civil-services",
    careers: [
      "Law",
      "Judiciary",
      "Civil Services",
      "Public Administration",
      "Legal Research",
      "Corporate Law",
      "Criminal Law",
      "International Law",
      "Governance",
      "Policy Research",
    ],
    icon: Scale,
    accent: "emerald",
  },
  {
    title: "Commerce",
    id: "commerce",
    careers: [
      "Chartered Accountancy",
      "Company Secretary",
      "Cost Accountancy",
      "Accounting",
      "Taxation",
      "Auditing",
      "Financial Reporting",
      "Banking",
      "Commerce Research",
      "Financial Analysis",
    ],
    icon: ChartColumn,
    accent: "violet",
  },
  {
    title: "Management",
    id: "management",
    careers: [
      "Human Resources",
      "Operations Management",
      "Business Administration",
      "Project Management",
      "Supply Chain Management",
      "Marketing Management",
      "Hospitality Management",
      "Retail Management",
      "Strategic Management",
      "Event Management",
    ],
    icon: GraduationCap,
    accent: "blue",
  },
  {
    title: "Arts",
    id: "arts",
    careers: [
      "Fine Arts",
      "Performing Arts",
      "Music",
      "Theatre",
      "Dance",
      "Creative Writing",
      "Film Studies",
      "Photography",
      "Visual Arts",
      "Art History",
    ],
    icon: Palette,
    accent: "emerald",
  },
  {
    title: "Humanities",
    id: "humanities",
    careers: [
      "History",
      "Sociology",
      "Philosophy",
      "Political Science",
      "Literature",
      "Linguistics",
      "Anthropology",
      "Geography",
      "Psychology",
      "Cultural Studies",
    ],
    icon: BookOpen,
    accent: "violet",
  },
  {
    title: "Media & Communication",
    id: "media-communication",
    careers: [
      "Journalism",
      "Digital Media",
      "Public Relations",
      "Advertising",
      "Content Creation",
      "Film & Television",
      "Broadcasting",
      "Mass Communication",
      "Social Media",
      "Corporate Communication",
    ],
    icon: Newspaper,
    accent: "blue",
  },
];

const tests = [
  {
    id: "interest",
    title: "Interest Test",
    desc: "Discover what genuinely interests you.",
    icon: Brain,
    accent: "blue",
  },
  {
    id: "personality",
    title: "Personality Test",
    desc: "Understand how you think and work.",
    icon: Sparkles,
    accent: "violet",
  },
  {
    id: "skills",
    title: "Skill Assessment",
    desc: "Analyze your strengths and abilities.",
    icon: BadgeCheck,
    accent: "emerald",
  },
];

const accentStyles = {
  blue: {
    icon: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    hover: "group-hover:border-blue-400/50",
    glow: "from-blue-500/10",
    border: "border-blue-500/30",
  },
  emerald: {
    icon: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    hover: "group-hover:border-emerald-400/50",
    glow: "from-emerald-500/10",
    border: "border-emerald-500/30",
  },
  violet: {
    icon: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    hover: "group-hover:border-violet-400/50",
    glow: "from-violet-500/10",
    border: "border-violet-500/30",
  },
};

export default function ExplorePage() {
  const router = useRouter();
  const [flippedDomains, setFlippedDomains] = useState<string[]>([]);

  const startAssessment = (type: string) => {
    router.push(`/test?type=${encodeURIComponent(type)}`);
  };

  const startDomainAssessment = (domainId: string) => {
    router.push(
      `/test?type=domain&domain=${encodeURIComponent(domainId)}`
    );
  };

  const toggleDomain = (domainId: string) => {
    setFlippedDomains((current) =>
      current.includes(domainId)
        ? current.filter((id) => id !== domainId)
        : [...current, domainId]
    );
  };

  const flipDomain = (domainId: string) => {
    setFlippedDomains((current) =>
      current.includes(domainId) ? current : [...current, domainId]
    );
  };

  const unflipDomain = (domainId: string) => {
    setFlippedDomains((current) =>
      current.filter((id) => id !== domainId)
    );
  };

  return (
    <main className="motion-smooth min-h-screen bg-background text-foreground transition-colors duration-500">
      <Navbar />

      {/* HERO */}
      <section className="relative isolate overflow-hidden px-4 py-20 sm:px-6 sm:py-24">
        <img
          src="/career-bg.png"
          alt="Explore career opportunities"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />

        <div className="absolute inset-0 -z-10 bg-slate-950/70" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-950/50 via-transparent to-violet-950/60" />

        <div className="mx-auto max-w-5xl text-center text-white">
          <div className="rounded-[32px] border border-white/20 bg-slate-950/35 px-6 py-12 shadow-2xl backdrop-blur-md sm:rounded-[40px] sm:px-10 sm:py-16">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-200">
              <Sparkles className="h-4 w-4" />
              Your future starts here
            </div>

            <h1 className="mt-7 font-heading text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-7xl">
              Explore Your Future
            </h1>

            <p className="mx-auto mt-7 max-w-3xl text-lg leading-relaxed text-slate-200 sm:text-xl md:text-2xl">
              Discover career domains, AI-powered assessments,
              and personalized career guidance built for students.
            </p>

            <button
              type="button"
              onClick={() => startAssessment("personality")}
              className="mt-9 inline-flex items-center gap-3 rounded-2xl bg-emerald-400 px-7 py-4 font-bold text-emerald-950 shadow-lg shadow-black/20 transition-all duration-500 ease-out hover:-translate-y-1 hover:bg-emerald-300"
            >
              Start Your Assessment
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      {/* CAREER DOMAINS */}
      <section className="px-4 py-20 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-700 dark:text-blue-300">
              <Briefcase className="h-4 w-4" />
              Find your direction
            </span>

            <h2 className="mt-6 font-heading text-3xl font-bold text-foreground sm:text-4xl md:text-5xl">
              Explore Career Domains
            </h2>

            <p className="mt-5 text-lg leading-relaxed text-muted-foreground sm:text-xl">
              Discover industries and career paths aligned with your interests.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
            {domains.map((item) => {
              const Icon = item.icon;
              const accent =
                accentStyles[item.accent as keyof typeof accentStyles];
              const isFlipped = flippedDomains.includes(item.id);

              return (
                <div
                  key={item.id}
                  className="group relative h-[310px] cursor-pointer [perspective:1200px]"
                  onMouseEnter={() => flipDomain(item.id)}
                  onMouseLeave={() => unflipDomain(item.id)}
                  onFocus={() => flipDomain(item.id)}
                  onBlur={(event) => {
                    if (
                      !event.currentTarget.contains(
                        event.relatedTarget as Node | null
                      )
                    ) {
                      unflipDomain(item.id);
                    }
                  }}
                >
                  <div
                    className={`relative h-full w-full rounded-3xl [transform-style:preserve-3d] ${
                      isFlipped
                        ? "[transform:rotateY(180deg)]"
                        : "[transform:rotateY(0deg)]"
                    } transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]`}
                  >
                    {/* FRONT */}
                    <div
                      className={`absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-border bg-card p-7 text-center shadow-sm transition-colors duration-500 ${accent.hover} [backface-visibility:hidden]`}
                    >
                      <div
                        className={`absolute inset-0 bg-gradient-to-br ${accent.glow} via-transparent to-violet-500/5 opacity-0 transition-opacity duration-700 group-hover:opacity-100`}
                      />

                      <div
                        className={`relative flex h-20 w-20 items-center justify-center rounded-3xl transition-transform duration-700 ease-out group-hover:scale-110 ${accent.icon}`}
                      >
                        <Icon className="h-10 w-10" />
                      </div>

                      <h3 className="relative mt-7 font-heading text-xl font-bold leading-snug text-foreground sm:text-2xl">
                        {item.title}
                      </h3>

                      <p className="relative mt-3 text-sm text-muted-foreground">
                        Explore this domain
                      </p>

                      <div className="relative mt-5 flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <RotateCw className="h-3.5 w-3.5" />
                        <span>Hover to explore</span>
                      </div>

                      <button
                        type="button"
                        aria-label={`Show careers in ${item.title}`}
                        aria-expanded={isFlipped}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleDomain(item.id);
                        }}
                        className="absolute right-4 top-4 z-10 rounded-full border border-border bg-background/80 p-2 text-muted-foreground shadow-sm transition-all duration-500 hover:rotate-45 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:hidden"
                      >
                        <RotateCw className="h-4 w-4" />
                      </button>
                    </div>

                    {/* BACK */}
                    <div
                      className={`absolute inset-0 flex flex-col overflow-hidden rounded-3xl border ${accent.border} bg-card p-6 shadow-xl [backface-visibility:hidden] [transform:rotateY(180deg)]`}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-heading text-lg font-bold text-foreground">
                          {item.title}
                        </h3>

                        <button
                          type="button"
                          aria-label={`Flip ${item.title} card back`}
                          onClick={() => unflipDomain(item.id)}
                          className="rounded-full p-2 text-muted-foreground transition-all duration-500 hover:rotate-[-45deg] hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:hidden"
                        >
                          <RotateCw className="h-4 w-4" />
                        </button>
                      </div>

                      <ul className="mt-4 flex-1 space-y-2 overflow-y-auto">
                        {item.careers.map((career) => (
                          <li
                            key={career}
                            className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors duration-300 hover:text-foreground"
                          >
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                            {career}
                          </li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          startDomainAssessment(item.id);
                        }}
                        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 via-[#087568] to-violet-800 px-4 py-3 text-sm font-semibold text-white shadow-md transition-all duration-500 ease-out hover:-translate-y-0.5 hover:brightness-110 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                      >
                        Take Assessment
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ASSESSMENTS */}
      <section className="border-y border-border bg-muted/40 px-4 py-20 transition-colors duration-500 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
              <Brain className="h-4 w-4" />
              Understand yourself
            </span>

            <h2 className="mt-6 font-heading text-3xl font-bold text-foreground sm:text-4xl md:text-5xl">
              AI-Powered Assessments
            </h2>

            <p className="mt-5 text-lg leading-relaxed text-muted-foreground sm:text-xl">
              Understand yourself better with intelligent career tests.
            </p>
          </div>

          <div className="mt-14 grid gap-7 md:grid-cols-2 lg:mt-20 lg:grid-cols-3">
            {tests.map((item) => {
              const Icon = item.icon;
              const accent =
                accentStyles[item.accent as keyof typeof accentStyles];

              return (
                <div
                  key={item.id}
                  onClick={() => startAssessment(item.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      startAssessment(item.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className={`group flex cursor-pointer flex-col rounded-3xl border border-border bg-card p-8 shadow-sm transition-all duration-500 ease-out hover:-translate-y-2 hover:shadow-xl ${accent.hover}`}
                >
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-2xl transition-transform duration-500 ease-out group-hover:scale-110 ${accent.icon}`}
                  >
                    <Icon className="h-8 w-8" />
                  </div>

                  <h3 className="mt-7 font-heading text-2xl font-bold text-foreground">
                    {item.title}
                  </h3>

                  <p className="mt-4 flex-1 text-lg leading-relaxed text-muted-foreground">
                    {item.desc}
                  </p>

                  <div className="mt-8">
                    <span className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-violet-800 px-5 py-3 font-semibold text-white shadow-md transition-all duration-500 ease-out group-hover:gap-3 group-hover:brightness-110">
                      Start Assessment
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW CAREERAI HELPS */}
      <section className="px-4 py-20 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-gradient-to-br from-blue-800 via-[#123C83] to-violet-900 p-7 text-white shadow-xl shadow-blue-950/15 sm:rounded-[40px] sm:p-10 md:p-16">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-200">
                <Sparkles className="h-4 w-4" />
                Personalized guidance
              </div>

              <h2 className="mt-7 font-heading text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">
                How CareerAI Helps You
              </h2>

              <p className="mt-7 text-lg leading-relaxed text-blue-100 sm:text-xl">
                CareerAI uses intelligent analysis to understand your
                strengths, interests, skills and goals to guide you
                toward the best career paths.
              </p>
            </div>

            <div className="rounded-3xl border border-white/20 bg-white/10 p-7 backdrop-blur-md sm:p-10">
              <ul className="space-y-6">
                {[
                  "AI-powered recommendations",
                  "Personalized career roadmaps",
                  "Skill & personality analysis",
                  "Goal tracking & progress monitoring",
                  "Domain and career comparisons",
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-4">
                    <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-emerald-300" />
                    <span className="text-lg leading-relaxed text-white">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20 sm:px-6 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[32px] border border-border bg-card px-6 py-14 text-center shadow-xl shadow-blue-950/5 transition-colors duration-500 dark:shadow-black/20 sm:rounded-[40px] sm:px-10 sm:py-20">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-[#087568] to-violet-700 text-white shadow-lg">
            <Sparkles className="h-8 w-8" />
          </div>

          <h2 className="mt-7 font-heading text-3xl font-bold leading-tight text-foreground sm:text-4xl md:text-5xl">
            Start Exploring Your Future Today
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Take your first AI-powered career assessment and discover
            where your strengths can take you.
          </p>

          <button
            type="button"
            onClick={() => startAssessment("personality")}
            className="mt-9 inline-flex items-center gap-3 rounded-2xl bg-gradient-to-br from-blue-700 via-[#087568] to-violet-800 px-8 py-4 text-lg font-bold text-white shadow-lg shadow-blue-950/20 transition-all duration-500 ease-out hover:-translate-y-1 hover:brightness-110 hover:shadow-xl"
          >
            Start Free Test
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </section>

      <Footer />
    </main>
  );
}