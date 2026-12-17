"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Sparkles, ArrowRight } from "lucide-react";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

const faqSections = [
  {
    title: "Getting Started",
    questions: [
      {
        question: "What is CareerAI?",
        answer:
          "CareerAI is a career exploration platform for students. It brings together interest, personality and skill assessments, AI-generated career insights, career exploration and personalized learning roadmaps.",
      },
      {
        question: "Who can use CareerAI?",
        answer:
          "CareerAI is designed primarily for students exploring education and career possibilities. Its insights are intended to support exploration and reflection.",
      },
      {
        question: "Do I need an account?",
        answer:
          "You can explore the public pages without an account. An account is required for the personalized experience that saves your profile, assessments, reports and career journey.",
      },
    ],
  },
  {
    title: "Assessments and Reports",
    questions: [
      {
        question: "What assessments are available?",
        answer:
          "CareerAI currently includes an Interest Test, Personality Test and Skill Assessment. These help explore different aspects of your preferences and abilities.",
      },
      {
        question: "How are my career recommendations generated?",
        answer:
          "CareerAI uses AI to analyze assessment information and generate career guidance reports. Recommendations may consider your answers, identified traits and other available profile information.",
      },
      {
        question: "Are the results guaranteed to be accurate?",
        answer:
          "No. AI-generated results are suggestions based on the information provided and should not be treated as definitive conclusions, professional evaluations or guarantees of career success.",
      },
      {
        question: "Can I review previous assessment reports?",
        answer:
          "Your saved reports are available through your CareerAI dashboard and assessment history when you are signed in.",
      },
    ],
  },
  {
    title: "Career Journey",
    questions: [
      {
        question: "What is the Career Explorer?",
        answer:
          "Career Explorer helps you browse different career domains and consider possible directions that may align with your interests.",
      },
      {
        question: "What is a career roadmap?",
        answer:
          "A career roadmap is an AI-generated sequence of suggested learning activities, skills, projects and milestones for a selected career direction.",
      },
      {
        question: "Can I track my progress?",
        answer:
          "The Career Journey area lets you mark roadmap steps as completed and view your progress.",
      },
    ],
  },
  {
    title: "Account and Privacy",
    questions: [
      {
        question: "Where is my information stored?",
        answer:
          "CareerAI uses Supabase for authentication and storage of account-related information, profiles, assessments, reports and career journeys.",
      },
      {
        question: "Is my information used for AI generation?",
        answer:
          "Yes. Relevant assessment answers, report summaries or profile information may be sent to the AI service provider when generating reports, recommendations or roadmaps. Read the Privacy Policy for more information.",
      },
      {
        question: "How can I learn more about data handling?",
        answer:
          "Please read the Privacy Policy and Terms & Conditions. They explain the intended use of the platform and the data flows involved.",
      },
    ],
  },
];

export default function FAQsPage() {
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);

  const toggleQuestion = (question: string) => {
    setOpenQuestion((current) =>
      current === question ? null : question
    );
  };

  return (
    <>
      <Navbar />

      <main className="motion-smooth min-h-screen bg-background px-4 py-16 text-foreground transition-colors duration-500 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-5xl">
          {/* HERO */}
          <section className="relative isolate overflow-hidden rounded-[32px] border border-border bg-gradient-to-br from-blue-500/10 via-emerald-500/10 to-violet-500/15 px-6 py-14 text-center shadow-sm sm:rounded-[40px] sm:px-10 md:py-20">
            <div className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -right-16 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />
            <div className="pointer-events-none absolute right-1/3 top-0 h-48 w-48 rounded-full bg-emerald-500/5 blur-3xl" />

            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-2 font-sans text-sm font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                <Sparkles className="h-4 w-4" />
                Help Center
              </span>

              <h1 className="mt-6 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
                Frequently Asked Questions
              </h1>

              <p className="mx-auto mt-6 max-w-2xl font-sans text-base leading-relaxed text-muted-foreground sm:text-lg">
                Find answers about assessments, AI-generated insights,
                career roadmaps and your CareerAI account.
              </p>

              <div className="mt-8 flex justify-center gap-2">
                <span className="h-1.5 w-10 rounded-full bg-blue-500" />
                <span className="h-1.5 w-10 rounded-full bg-emerald-500" />
                <span className="h-1.5 w-10 rounded-full bg-violet-500" />
              </div>
            </div>
          </section>

          {/* FAQ SECTIONS */}
          <div className="mt-14 space-y-14 sm:mt-16">
            {faqSections.map((section, sectionIndex) => (
              <section key={section.title}>
                <div className="mb-6 flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-gradient-to-br from-blue-500/15 via-emerald-500/15 to-violet-500/15 font-heading text-sm font-extrabold text-foreground shadow-sm">
                    {String(sectionIndex + 1).padStart(2, "0")}
                  </span>

                  <h2 className="font-heading text-xl font-extrabold tracking-tight sm:text-2xl md:text-3xl">
                    {section.title}
                  </h2>
                </div>

                <div className="space-y-4">
                  {section.questions.map((item) => {
                    const isOpen = openQuestion === item.question;

                    return (
                      <div
                        key={item.question}
                        className={`overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen
                            ? "border-violet-500/30 shadow-md"
                            : "border-border hover:border-blue-500/30 hover:shadow-md"
                        }`}
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`faq-${sectionIndex}-${section.questions.indexOf(item)}`}
                          onClick={() => toggleQuestion(item.question)}
                          className="flex w-full cursor-pointer items-center justify-between gap-5 p-5 text-left font-sans text-base font-bold text-card-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:p-6 sm:text-lg"
                        >
                          <span>{item.question}</span>

                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              isOpen
                                ? "rotate-45 bg-violet-500/10 text-violet-600 dark:text-violet-400"
                                : "rotate-0 bg-muted text-violet-600 dark:text-violet-400"
                            }`}
                          >
                            <Plus className="h-5 w-5" />
                          </span>
                        </button>

                        <div
                          id={`faq-${sectionIndex}-${section.questions.indexOf(item)}`}
                          aria-hidden={!isOpen}
                          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isOpen
                              ? "grid-rows-[1fr] opacity-100"
                              : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <div className="min-h-0 overflow-hidden">
                            <p className="px-5 pb-6 font-sans text-sm leading-relaxed text-muted-foreground sm:px-6 sm:text-base">
                              {item.answer}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          {/* CLOSING CTA */}
          <section className="relative mt-16 overflow-hidden rounded-[32px] border border-violet-500/20 bg-gradient-to-br from-blue-500/10 via-emerald-500/10 to-violet-500/15 p-7 text-center shadow-sm sm:mt-20 sm:rounded-[40px] sm:p-12">
            <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />

            <div className="relative">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-card shadow-sm transition-transform duration-700 ease-out hover:rotate-6 hover:scale-105">
                <Sparkles className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
              </div>

              <h2 className="mt-6 font-heading text-2xl font-extrabold sm:text-3xl">
                Ready to explore your career options?
              </h2>

              <p className="mx-auto mt-3 max-w-xl font-sans leading-relaxed text-muted-foreground">
                Start with an assessment and discover possible directions.
              </p>

              <Link
                href="/explore"
                className="group mt-7 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-br from-blue-700 via-[#087568] to-violet-800 px-7 py-3.5 font-sans font-bold text-white shadow-lg shadow-indigo-500/20 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:brightness-110 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                Explore Assessments
                <ArrowRight className="h-5 w-5 transition-transform duration-500 ease-out group-hover:translate-x-1" />
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}