
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { ShieldCheck, AlertTriangle, Lock, Sparkles } from "lucide-react";

const sections = [
  {
    title: "1. Information We Collect",
    content: [
      "When you create an account, CareerAI processes account information such as your email address and the name you provide.",
      "When you use the platform, information may include profile details such as your grade, stream, career goal, selected career and bio.",
      "CareerAI also processes assessment answers, assessment types, identified traits, generated reports, career recommendations and roadmap progress.",
      "Technical information may also be processed by the hosting, authentication and infrastructure services used to operate the platform. The exact scope depends on those providers and their configurations.",
    ],
  },
  {
    title: "2. How We Use Information",
    content: [
      "To create and authenticate your account.",
      "To save and display your profile, assessment history and generated reports.",
      "To generate career insights, recommendations, overall career profiles and learning roadmaps.",
      "To display your dashboard and track progress through your career journey.",
      "To maintain, troubleshoot and improve the platform.",
    ],
  },
  {
    title: "3. Storage and Service Providers",
    content: [
      "CareerAI uses Supabase for authentication and database storage. Information stored by the application includes profile information, assessment records, reports and career journeys.",
      "CareerAI uses OpenRouter to access AI models for generating reports, overall profiles, career recommendations and roadmaps.",
      "Relevant information is sent to the AI service as part of these generation requests. Depending on the feature, this may include assessment answers, assessment summaries, profile information, selected career goals or existing recommendations.",
      "These providers process information under their own terms and privacy practices. Please review their policies to understand their handling of data.",
    ],
  },
  {
    title: "4. AI-Generated Information",
    content: [
      "CareerAI uses automated AI processing to generate career-related insights from information you provide.",
      "AI-generated content may be incomplete, inaccurate, outdated or unsuitable for your individual circumstances. It should be reviewed thoughtfully and should not be treated as a guaranteed outcome or professional assessment.",
      "Do not submit sensitive personal information that is not needed for career exploration.",
    ],
  },
  {
    title: "5. Sharing of Information",
    content: [
      "CareerAI does not need to publish your assessment answers or reports publicly for the features described on the platform.",
      "Information is processed by service providers when necessary to provide authentication, database storage and AI generation features.",
      "Information may also need to be disclosed where required by applicable law or to address security, misuse or legal concerns.",
      "The exact processing and sharing practices are subject to the configurations and policies of the services used by CareerAI.",
    ],
  },
  {
    title: "6. Data Security",
    content: [
      "CareerAI uses authenticated access and database access controls to help restrict access to account-related information.",
      "No online service can guarantee absolute security. Users should keep their passwords confidential and use a password that is not reused on other services.",
    ],
  },
  {
    title: "7. Data Retention and Requests",
    content: [
      "Account information and saved career data may remain stored while an account and its associated records are maintained.",
      "The current application code does not establish a complete public data-retention schedule or a self-service account deletion process. Specific retention and deletion procedures should be confirmed before public launch.",
      "For privacy-related requests, use a verified contact channel published by the platform operator. Do not send passwords or authentication secrets in a request.",
    ],
  },
  {
    title: "8. Children and Students",
    content: [
      "CareerAI is designed primarily for students. If you are under the age at which you can legally consent to online data processing in your location, you should use the service only with the involvement and permission of a parent or legal guardian where required by applicable law.",
      "The platform operator should establish and publish age-appropriate privacy and consent procedures before making the service available to younger users.",
    ],
  },
  {
    title: "9. Changes to This Policy",
    content: [
      "This Privacy Policy may be updated as CareerAI changes its features, service providers or data practices. The published version should include the date on which it was last updated.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-background px-5 py-14 text-foreground transition-colors duration-300 md:px-8 md:py-20">
        <div className="mx-auto max-w-5xl">
          <article className="overflow-hidden rounded-[32px] border border-border bg-card shadow-sm">
            {/* Header */}
            <header className="relative isolate overflow-hidden border-b border-border bg-gradient-to-br from-blue-500/10 via-emerald-500/10 to-violet-500/15 px-7 py-12 md:px-12 md:py-16">
              <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />

              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 font-sans text-sm font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  <ShieldCheck className="h-4 w-4" />
                  Legal · Privacy
                </span>

                <h1 className="mt-7 font-heading text-4xl font-extrabold tracking-tight md:text-6xl">
                  Privacy Policy
                </h1>

                <p className="mt-5 max-w-3xl font-sans text-lg leading-relaxed text-muted-foreground">
                  This draft explains how CareerAI processes information when
                  you use its career assessment and guidance features.
                </p>

                <p className="mt-5 font-sans text-sm text-muted-foreground">
                  Draft for review · Last updated: December 7, 2026
                </p>

                <div className="mt-8 flex gap-2">
                  <span className="h-1.5 w-10 rounded-full bg-blue-500" />
                  <span className="h-1.5 w-10 rounded-full bg-emerald-500" />
                  <span className="h-1.5 w-10 rounded-full bg-violet-500" />
                </div>
              </div>
            </header>

            <div className="p-6 md:p-12">
              {/* Publication notice */}
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 md:p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="font-heading text-lg font-bold text-foreground">
                      Publication note
                    </h2>
                    <p className="mt-2 font-sans leading-relaxed text-muted-foreground">
                      This is a working policy draft, not a substitute for
                      legal review. Confirm the operating entity, contact
                      details, provider terms, retention periods, user rights
                      and applicable legal requirements before publishing it
                      as final.
                    </p>
                  </div>
                </div>
              </div>

              {/* Policy sections */}
              <div className="mt-12 space-y-10 md:space-y-12">
                {sections.map((section, index) => (
                  <section
                    key={section.title}
                    className="group border-b border-border pb-9 last:border-0 last:pb-0"
                  >
                    <div className="flex items-start gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 via-emerald-500/15 to-violet-500/15 font-heading text-sm font-extrabold text-foreground transition-transform duration-300 group-hover:scale-110">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="min-w-0 flex-1">
                        <h2 className="font-heading text-xl font-bold tracking-tight text-card-foreground md:text-2xl">
                          {section.title}
                        </h2>

                        <div className="mt-5 space-y-4">
                          {section.content.map((paragraph) => (
                            <p
                              key={paragraph}
                              className="font-sans leading-7 text-muted-foreground"
                            >
                              {paragraph}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>
                ))}
              </div>

              {/* Closing note */}
              <div className="mt-12 rounded-2xl border border-violet-500/20 bg-gradient-to-r from-blue-500/5 via-emerald-500/5 to-violet-500/10 p-6">
                <div className="flex items-center gap-3">
                  <Lock className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                  <h2 className="font-heading text-lg font-bold">
                    Your information matters
                  </h2>
                </div>
                <p className="mt-3 font-sans leading-relaxed text-muted-foreground">
                  We encourage you to review this policy carefully so you
                  understand how information is used throughout your
                  CareerAI experience.
                </p>
                <div className="mt-4 flex items-center gap-2 font-sans text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  <Sparkles className="h-4 w-4" />
                  CareerAI
                </div>
              </div>
            </div>
          </article>
        </div>
      </main>

      <Footer />
    </>
  );
}