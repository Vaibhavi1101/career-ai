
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
  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-background px-6 py-20 text-foreground">
        <div className="mx-auto max-w-5xl">
          {/* Hero */}
          <div className="relative isolate overflow-hidden rounded-[32px] border border-border bg-gradient-to-br from-blue-500/10 via-emerald-500/10 to-violet-500/15 px-6 py-14 text-center md:px-12 md:py-20">
            <div className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -right-16 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />

            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-2 font-sans text-sm font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                <Sparkles className="h-4 w-4" />
                Help Center
              </span>

              <h1 className="mt-6 font-heading text-4xl font-extrabold tracking-tight md:text-6xl">
                Frequently Asked Questions
              </h1>

              <p className="mx-auto mt-6 max-w-2xl font-sans text-lg leading-relaxed text-muted-foreground">
                Find answers about assessments, AI-generated insights,
                career roadmaps and your CareerAI account.
              </p>

              <div className="mt-8 flex justify-center gap-2">
                <span className="h-1.5 w-10 rounded-full bg-blue-500" />
                <span className="h-1.5 w-10 rounded-full bg-emerald-500" />
                <span className="h-1.5 w-10 rounded-full bg-violet-500" />
              </div>
            </div>
          </div>

          {/* FAQ Sections */}
          <div className="mt-16 space-y-14">
            {faqSections.map((section, sectionIndex) => (
              <section key={section.title}>
                <div className="mb-6 flex items-center gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 via-emerald-500/15 to-violet-500/15 font-heading text-sm font-extrabold text-foreground">
                    {String(sectionIndex + 1).padStart(2, "0")}
                  </span>

                  <h2 className="font-heading text-2xl font-extrabold tracking-tight md:text-3xl">
                    {section.title}
                  </h2>
                </div>

                <div className="space-y-4">
                  {section.questions.map((item) => (
                    <details
                      key={item.question}
                      className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:border-blue-500/30 hover:shadow-md open:border-violet-500/30 open:shadow-md"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-5 p-5 font-sans text-base font-bold text-card-foreground marker:hidden md:p-6 md:text-lg [&::-webkit-details-marker]:hidden">
                        <span>{item.question}</span>

                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-violet-600 transition-all duration-300 group-open:rotate-45 group-open:bg-violet-500/10 dark:text-violet-400">
                          <Plus className="h-5 w-5" />
                        </span>
                      </summary>

                      <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 group-open:grid-rows-[1fr]">
                        <div className="overflow-hidden">
                          <p className="px-5 pb-6 font-sans leading-relaxed text-muted-foreground md:px-6">
                            {item.answer}
                          </p>
                        </div>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* Closing CTA */}
          <section className="relative mt-20 overflow-hidden rounded-[32px] border border-violet-500/20 bg-gradient-to-br from-blue-500/10 via-emerald-500/10 to-violet-500/15 p-8 text-center md:p-12">
            <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />

            <div className="relative">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
                <Sparkles className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
              </div>

              <h2 className="mt-6 font-heading text-2xl font-extrabold md:text-3xl">
                Ready to explore your career options?
              </h2>

              <p className="mx-auto mt-3 max-w-xl font-sans leading-relaxed text-muted-foreground">
                Start with an assessment and discover possible directions.
              </p>

              <Link
                href="/explore"
                className="group mt-7 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-7 py-3.5 font-sans font-bold text-white shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                Explore Assessments
                <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}